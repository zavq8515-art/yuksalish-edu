"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ParolniTiklashPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSendCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Tizim bilan ulanishda xatolik yuz berdi.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/yangi-parol`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(
        "Xat yuborishda xatolik (yoki soatlik pochta limiti to'lgan): " +
          error.message
      );
      return;
    }

    setStep("code");
    setSuccessMsg(
      `${email.trim()} pochtangizga tiklash kodi yuborildi. Pochtadagi kodni va yangi parolingizni shu yerda kiriting.`
    );
  }

  async function handleVerifyAndUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanedCode = otpCode.replace(/\s+/g, "").trim();
    if (cleanedCode.length < 6) {
      setErrorMsg("Iltimos, pochtangizga kelgan raqamli kodni to'liq kiriting.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Ikkala parol bir-biriga mos kelmadi.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Tizim bilan ulanishda xatolik yuz berdi.");
      return;
    }

    setLoading(true);
    const { error: verifyErr } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: cleanedCode,
      type: "recovery",
    });

    if (verifyErr) {
      setLoading(false);
      setErrorMsg(
        "Kod noto'g'ri yoki muddati tugagan. Iltimos, qaytadan tekshiring."
      );
      return;
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setLoading(false);

    if (updateErr) {
      setErrorMsg("Parolni yangilashda xatolik: " + updateErr.message);
      return;
    }

    setSuccessMsg(
      "Parolingiz muvaffaqiyatli yangilandi! Shaxsiy kabinetga yo'naltirilmoqda..."
    );
    setTimeout(() => {
      router.push("/kabinet");
      router.refresh();
    }, 1500);
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-lowest border border-outline-variant rounded-2xl p-7 sm:p-8 flex flex-col gap-6">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
            Imron Yuksalish • Parolni tiklash
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            {step === "email"
              ? "Parolni tiklash"
              : "Kod va yangi parolni kiriting"}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {step === "email"
              ? "Email manzilingizni kiriting — pochtangizga tiklash kodi yuboramiz."
              : "Pochtadagi raqamli kodni kiriting va yangi parol o'rnating."}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-error/30 bg-error-container p-4 text-sm text-error"
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success-container p-4 text-sm text-success"
          >
            ✓ {successMsg}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleSendCode} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-email"
                className="text-sm font-semibold text-primary"
              >
                Email manzil
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ism@example.com"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 transition-colors text-sm font-semibold cursor-pointer"
            >
              {loading ? "Yuborilmoqda..." : "Tiklash kodini yuborish"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleVerifyAndUpdate}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="otp-code"
                className="text-sm font-semibold text-primary"
              >
                Pochtadagi raqamli kod
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                required
                maxLength={8}
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="123456"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-primary text-center font-mono text-xl tracking-[0.3em] focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-pass"
                className="text-sm font-semibold text-primary"
              >
                Yangi parol
              </label>
              <input
                id="new-pass"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Kamida 6 ta belgi"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-pass"
                className="text-sm font-semibold text-primary"
              >
                Yangi parolni takrorlang
              </label>
              <input
                id="confirm-pass"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Parolni qayta kiriting"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 transition-colors text-sm font-semibold cursor-pointer"
            >
              {loading ? "Yangilanmoqda..." : "Parolni yangilash va kirish"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setErrorMsg(null);
              }}
              className="text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              ← Emailni o&apos;zgartirish
            </button>
          </form>
        )}

        <p className="text-sm text-center text-on-surface-variant pt-2 border-t border-outline-variant">
          Parolingiz esingizga tushdimi?{" "}
          <Link
            href="/kirish"
            className="font-semibold text-secondary hover:text-primary"
          >
            Kirishga qaytish
          </Link>
        </p>
      </div>
    </main>
  );
}
