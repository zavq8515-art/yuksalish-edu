import type { Metadata } from "next";
import ExamSimulatorClient from "@/components/ExamSimulatorClient";

export const metadata: Metadata = {
  title: "Imtihonlar markazi — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Matematika, Fizika, Ona tili va adabiyot, Tarix, Rus tili va Ingliz tili bo'yicha vaqtli imtihon simulyatori va xatolar tahlili.",
};

export default function ImtihonlarPage() {
  return <ExamSimulatorClient />;
}
