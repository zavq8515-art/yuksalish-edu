"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function KirishPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase kaliti hali .env.local fayliga kiritilmagan. Avval kalitni ulab, serverni qayta ishga tushiring."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("invalid login")) {
        setErrorMsg("Email yoki parol noto'g'ri. Qaytadan tekshirib ko'ring.");
      } else if (error.message.toLowerCase().includes("email not confirmed")) {
        setErrorMsg(
          "Email manzilingiz hali tasdiqlanmagan. Pochtadagi tasdiqlash havolasini bosing."
        );
      } else {
        setErrorMsg("Kirishda xatolik yuz berdi: " + error.message);
      }
      return;
    }

    router.push("/kabinet");
    router.refresh();
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-lowest border border-outline-variant rounded-2xl p-7 sm:p-8 flex flex-col gap-6">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
            Imron Yuksalish
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            Hisobga kirish
          </h1>
          <p className="text-sm text-on-surface-variant">
            Darslar va test natijalaringizni davom ettirish uchun kiring.
          </p>
        </div>

        {!supabaseReady && (
          <div className="rounded-xl border border-warning/30 bg-warning-container p-4 text-xs text-warning leading-relaxed">
            <strong>Eslatma:</strong> Supabase kaliti hali{" "}
            <code className="font-mono font-semibold">.env.local</code> fayliga
            kiritilmagan. Kalitni qo&apos;ygach, kirish tizimi to&apos;liq
            ishlaydi.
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-primary"
              >
                Parol
              </label>
              <Link
                href="/parolni-tiklash"
                className="text-xs font-semibold text-secondary hover:text-primary"
              >
                Parolni unutdingizmi?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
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
            {loading ? "Kirilmoqda..." : "Kirish"}
          </button>
        </form>

        <p className="text-sm text-center text-on-surface-variant pt-2 border-t border-outline-variant">
          Hali hisobingiz yo&apos;qmi?{" "}
          <Link
            href="/royxatdan-otish"
            className="font-semibold text-secondary hover:text-primary"
          >
            Ro&apos;yxatdan o&apos;tish
          </Link>
        </p>
      </div>
    </main>
  );
}
