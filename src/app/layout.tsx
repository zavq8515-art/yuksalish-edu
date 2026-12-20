import type { Metadata } from "next";
import {
  Instrument_Sans,
  Red_Hat_Mono,
  Wix_Madefor_Display,
} from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const wixMadeforDisplay = Wix_Madefor_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${wixMadeforDisplay.variable} ${instrumentSans.variable} ${redHatMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
