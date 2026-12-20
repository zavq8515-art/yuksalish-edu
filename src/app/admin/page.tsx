import type { Metadata } from "next";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Administrator paneli — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Faqat administratorlar uchun Imron Yuksalish boshqaruv markazi.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
