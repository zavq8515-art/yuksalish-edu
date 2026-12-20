import type { Metadata } from "next";
import PaymentClient from "@/components/PaymentClient";

export const metadata: Metadata = {
  title: "To'lov va obuna — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Imron Yuksalish kurslariga yozilish va Click/Payme to'lov tayyorgarligi.",
};

export default function TolovPage() {
  return <PaymentClient />;
}
