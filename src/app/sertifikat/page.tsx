import type { Metadata } from "next";
import { Suspense } from "react";
import CertificateClient from "@/components/CertificateClient";

export const metadata: Metadata = {
  title: "Elektron sertifikat — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Imron Yuksalish imtihon natijalari bo'yicha elektron sertifikat.",
};

export default function SertifikatPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 flex items-center justify-center p-12 text-sm text-on-surface-variant">
          Sertifikat tayyorlanmoqda...
        </main>
      }
    >
      <CertificateClient />
    </Suspense>
  );
}
