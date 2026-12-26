"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CertificateClient() {
  const searchParams = useSearchParams();
  const fan = searchParams.get("fan") || "Matematika";
  const ball = searchParams.get("ball") || "100";
  const daraja = searchParams.get("daraja") || "A+";

  const [studentName, setStudentName] = useState("Imron Yuksalish Tinglovchisi");
  const [certDate] = useState(() => new Date().toLocaleDateString("uz-UZ"));
  const [certId] = useState(
    () => `IY-2026-${Math.floor(100000 + Math.random() * 900000)}`
  );

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      const metaName =
        typeof data.user?.user_metadata?.full_name === "string"
          ? data.user.user_metadata.full_name
          : "";
      if (metaName) {
        setStudentName(metaName);
      }
    });
  }, []);

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      {/* Action Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/imtihonlar"
          className="text-sm font-semibold text-secondary hover:text-primary"
        >
          ← Imtihonlar markaziga qaytish
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold transition-colors cursor-pointer"
        >
          Chop etish / PDF saqlash
        </button>
      </div>

      {/* CERTIFICATE CARD */}
      <section className="bg-surface-lowest border-4 border-primary rounded-2xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
        <div className="border-2 border-outline-variant rounded-xl p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          {/* Header Seal */}
          <div className="flex flex-col items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold tracking-wide uppercase">
              Imron Yuksalish • imron-yuksalish.uz
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary tracking-tight mt-2">
              ELEKTRON SERTIFIKAT
            </h1>
            <p className="text-xs font-mono text-on-surface-variant">
              Seriya raqami: {certId}
            </p>
          </div>

          <div className="w-24 h-1 rounded-full bg-secondary" />

          {/* Recipient */}
          <div className="space-y-2">
            <p className="text-sm text-on-surface-variant">
              Ushbu sertifikat quyidagi tinglovchiga taqdim etiladi:
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-primary">
              {studentName}
            </p>
          </div>

          {/* Achievement */}
          <p className="text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
            <strong>Imron Yuksalish</strong> onlayn ta&apos;lim
            platformasida <strong>{fan}</strong> fanidan vaqtli imtihon
            simulyatorini muvaffaqiyatli topshirib, yuqori bilim darajasini
            namoyish etgani uchun berildi.
          </p>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-4 w-full max-w-md pt-2">
            <div className="p-3 rounded-xl bg-surface-low border border-outline-variant">
              <p className="text-xs text-on-surface-variant">Fan</p>
              <p className="font-display font-bold text-sm text-primary mt-0.5">
                {fan}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-low border border-outline-variant">
              <p className="text-xs text-on-surface-variant">Natija</p>
              <p className="font-mono font-bold text-base text-secondary mt-0.5">
                {ball}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-success-container border border-success/30">
              <p className="text-xs text-success">Daraja</p>
              <p className="font-mono font-bold text-base text-success mt-0.5">
                {daraja}
              </p>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="w-full pt-6 mt-2 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-on-surface-variant">
            <div className="text-center sm:text-left">
              <p className="font-semibold text-primary">Berilgan sana:</p>
              <p className="font-mono">{certDate}</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="font-semibold text-primary">
                Imron Yuksalish Ma&apos;muriyati
              </p>
              <p>imron-yuksalish.uz — Raqamli ta&apos;lim ekotizimi</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
