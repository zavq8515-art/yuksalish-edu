import type { Metadata } from "next";
import { Inter, Unbounded } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-display",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "Imron Yuksalish (imron-yuksalish.uz) — Bilimni egalla. Imtihondan o't. Kelajagingni qur.",
  description:
    "Abituriyentlar, talabalar, o'qituvchilar, milliy sertifikat nomzodlari va maktab o'quvchilari uchun zamonaviy raqamli ta'lim platformasi — imron-yuksalish.uz",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uz"
      className={`${unbounded.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-sans selection:bg-primary/40 selection:text-on-surface">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
