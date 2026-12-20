import type { Metadata } from "next";
import TeacherDashboardClient from "@/components/TeacherDashboardClient";

export const metadata: Metadata = {
  title: "O'qituvchi kabineti — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "O'qituvchilar uchun video darslar, PDF materiallar va topshiriqlarni boshqarish paneli.",
};

export default function OqituvchiPage() {
  return <TeacherDashboardClient />;
}
