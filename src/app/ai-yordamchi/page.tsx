import type { Metadata } from "next";
import AiTutorClient from "@/components/AiTutorClient";

export const metadata: Metadata = {
  title: "AI Ta'lim yordamchisi — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Matematika, Fizika, Ona tili va adabiyot, Tarix, Rus tili va Ingliz tili bo'yicha 24/7 AI repetitor.",
};

export default function AiYordamchiPage() {
  return <AiTutorClient />;
}
