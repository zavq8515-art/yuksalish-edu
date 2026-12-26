"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ParolniTiklashPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
      redirectTo: `${window.location.origin}/auth/callback?next=/yangi-parol`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(
        "Tiklash xatini yuborishda xatolik (yoki soatlik pochta limiti to'lgan): " +
          error.message
      );
      return;
    }

    setSuccessMsg(
      `${email.trim()} pochtangizga parolni tiklash havolasi yuborildi. Xatni ochib (Spam papkasini ham tekshiring) yangi parol o'rnating.`
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-lowest border border-outline-variant rounded-2xl p-7 sm:p-8 flex flex-col gap-6">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
            Imron Yuksalish • Xavfsizlik
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            Parolni tiklash
          </h1>
          <p className="text-sm text-on-surface-variant">
            Ro&apos;yxatdan o&apos;tgan email manzilingizni kiriting — yangi
            parol o&apos;rnatish havolasini yuboramiz.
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            {loading ? "Yuborilmoqda..." : "Tiklash havolasini yuborish"}
          </button>
        </form>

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
