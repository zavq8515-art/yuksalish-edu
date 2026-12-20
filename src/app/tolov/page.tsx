import type { Metadata } from "next";
import PaymentClient from "@/components/PaymentClient";

export const metadata: Metadata = {
  title: "To'lov va obuna — Yuksalish Edu (yuksalishedu.uz)",
  description:
    "Yuksalish Edu kurslariga yozilish va Click/Payme to'lov tayyorgarligi.",
};

export default function TolovPage() {
  return <PaymentClient />;
}
