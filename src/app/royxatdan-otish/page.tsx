"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const targetGroups = [
  "Abituriyent",
  "Talaba",
  "O'qituvchi",
  "Milliy sertifikat nomzodi",
  "Maktab o'quvchisi",
];

export default function RoyxatdanOtishPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();

  const [step, setStep] = useState<"register" | "verify">("register");
  const [fullName, setFullName] = useState("");
  const [targetGroup, setTargetGroup] = useState(targetGroups[0]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (fullName.trim().length < 3) {
      setErrorMsg("Iltimos, to'liq ism va familiyangizni kiriting.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase kaliti hali .env.local fayliga kiritilmagan. Avval kalitni ulab, serverni qayta ishga tushiring."
      );
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          target_group: targetGroup,
        },
      },
    });
    setLoading(false);

    if (error) {
      setErrorMsg("Ro'yxatdan o'tishda xatolik: " + error.message);
      return;
    }

    if (data.session) {
      router.push("/kabinet");
      router.refresh();
      return;
    }

    setStep("verify");
    setInfoMsg(
      `${email.trim()} manziliga tasdiqlash kodi yuborildi. Pochtadagi kodni quyida kiriting.`
    );
  }

  async function handleVerifyOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanedCode = otpCode.replace(/\s+/g, "").trim();
    if (cleanedCode.length < 6) {
      setErrorMsg("Iltimos, pochtangizga kelgan to'liq raqamli kodni kiriting.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Supabase ulanishi topilmadi.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: cleanedCode,
      type: "signup",
    });
    setLoading(false);

    if (error) {
      setErrorMsg(
        "Kod noto'g'ri yoki muddati tugagan. Iltimos, qaytadan tekshiring yoki yangi kod so'rang."
      );
      return;
    }

    router.push("/fanlar");
    router.refresh();
  }

  async function handleResendCode() {
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = createClient();
    if (!supabase) return;

    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
    });
    setResending(false);

    if (error) {
      setErrorMsg("Kodni qayta yuborishda xatolik: " + error.message);
      return;
    }

    setInfoMsg("Yangi tasdiqlash kodi pochtangizga qayta yuborildi.");
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-lowest border border-outline-variant rounded-2xl p-7 sm:p-8 flex flex-col gap-6">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-tertiary-container text-tertiary">
            imron-yuksalish.uz •{" "}
            {step === "register" ? "Yangi hisob" : "Emailni tasdiqlash"}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            {step === "register"
              ? "Ro'yxatdan o'tish"
              : "Tasdiqlash kodini kiriting"}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {step === "register"
              ? "Bepul hisob oching va Imron Yuksalish platformasida ta'limni boshlang."
              : "Elektron pochtangizga yuborilgan raqamli kodni kiriting."}
          </p>
        </div>

        {!supabaseReady && (
          <div className="rounded-xl border border-warning/30 bg-warning-container p-4 text-xs text-warning leading-relaxed">
            <strong>Eslatma:</strong> Supabase kaliti hali{" "}
            <code className="font-mono font-semibold">.env.local</code> fayliga
            kiritilmagan.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-error/30 bg-error-container p-4 text-sm text-error"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success-container p-4 text-sm text-success"
          >
            {infoMsg}
          </div>
        )}

        {step === "register" ? (
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="fullName"
                className="text-sm font-semibold text-primary"
              >
                Ism va familiya
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Azizbek Karimov"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="targetGroup"
                className="text-sm font-semibold text-primary"
              >
                Ta&apos;lim yo&apos;nalishingiz
              </label>
              <select
                id="targetGroup"
                value={targetGroup}
                onChange={(e) => setTargetGroup(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              >
                {targetGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-primary"
              >
                Email manzil
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ism@example.com"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-primary"
              >
                Parol yarating
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kamida 6 ta belgi"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 transition-colors text-sm font-semibold cursor-pointer"
            >
              {loading ? "Kod yuborilmoqda..." : "Hisob yaratish"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="otpCode"
                className="text-sm font-semibold text-primary"
              >
                Pochtadagi tasdiqlash kodi
              </label>
              <input
                id="otpCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={8}
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="123456"
                className="w-full px-4 py-3.5 rounded-lg border border-outline-variant bg-surface text-primary text-center font-mono text-2xl tracking-[0.4em] focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 transition-colors text-sm font-semibold cursor-pointer"
            >
              {loading ? "Tekshirilmoqda..." : "Kodni tasdiqlash va kirish"}
            </button>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resending}
                className="font-semibold text-secondary hover:text-primary disabled:opacity-60 cursor-pointer"
              >
                {resending ? "Yuborilmoqda..." : "Kodni qayta yuborish"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("register");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
              >
                Emailni o&apos;zgartirish
              </button>
            </div>
          </form>
        )}

        <p className="text-sm text-center text-on-surface-variant pt-2 border-t border-outline-variant">
          Allaqachon hisobingiz bormi?{" "}
          <Link
            href="/kirish"
            className="font-semibold text-secondary hover:text-primary"
          >
            Kirish
          </Link>
        </p>
      </div>
    </main>
  );
}
