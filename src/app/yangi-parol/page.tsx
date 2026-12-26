"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function YangiParolPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        session &&
        (event === "PASSWORD_RECOVERY" ||
          event === "SIGNED_IN" ||
          event === "INITIAL_SESSION")
      ) {
        setSessionReady(true);
        setErrorMsg(null);
        setCheckingSession(false);
      }
    });

    async function prepareRecoverySession() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const tokenHash = params.get("token_hash");
      const type = params.get("type");

      if (code) {
        await supabase!.auth.exchangeCodeForSession(code);
      } else if (tokenHash && type === "recovery") {
        await supabase!.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });
      }

      const { data } = await supabase!.auth.getSession();
      if (data.session) {
        setSessionReady(true);
        setErrorMsg(null);
      } else {
        setErrorMsg(
          "Tasdiqlangan sessiya topilmadi. Iltimos, pochtangizga kelgan eng oxirgi havolani shu brauzerda oching yoki yangidan so'rang."
        );
      }
      setCheckingSession(false);
    }

    prepareRecoverySession();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 6) {
      setErrorMsg("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Ikkala parol bir-biriga mos kelmadi. Qaytadan tekshiring.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Tizim bilan ulanishda xatolik yuz berdi.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg("Parolni yangilashda xatolik: " + error.message);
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
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-tertiary-container text-tertiary">
            Imron Yuksalish • Yangi parol
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            Yangi parol o&apos;rnatish
          </h1>
          <p className="text-sm text-on-surface-variant">
            Hisobingiz uchun eslab qolishga oson, lekin ishonchli yangi parol
            kiriting.
          </p>
        </div>

        {checkingSession && (
          <div className="rounded-xl bg-surface-low p-4 text-sm text-on-surface-variant">
            Tiklash havolasi tekshirilmoqda...
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-error/30 bg-error-container p-4 text-sm text-error space-y-2"
          >
            <p>{errorMsg}</p>
            <Link
              href="/parolni-tiklash"
              className="inline-block text-xs font-semibold underline"
            >
              Yangi tiklash havolasi so&apos;rash →
            </Link>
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

        {!checkingSession && sessionReady && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="text-sm font-semibold text-primary"
              >
                Yangi parol
              </label>
              <input
                id="new-password"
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

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="text-sm font-semibold text-primary"
              >
                Yangi parolni takrorlang
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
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
              {loading ? "Saqlanmoqda..." : "Yangi parolni saqlash"}
            </button>
          </form>
        )}

        <p className="text-sm text-center text-on-surface-variant pt-2 border-t border-outline-variant">
          <Link
            href="/kirish"
            className="font-semibold text-secondary hover:text-primary"
          >
            ← Kirish sahifasiga qaytish
          </Link>
        </p>
      </div>
    </main>
  );
}
