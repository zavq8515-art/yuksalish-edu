import type { Metadata } from "next";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Administrator paneli — Yuksalish Edu (yuksalishedu.uz)",
  description:
    "Faqat administratorlar uchun Yuksalish Edu boshqaruv markazi.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
