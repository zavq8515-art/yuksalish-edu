import type { Metadata } from "next";
import DashboardClient from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Shaxsiy kabinet — Imron Yuksalish (imronyuksalish.uz)",
  description:
    "O'quvchi shaxsiy kabineti: fanlar, o'qish jarayoni, video darslar va uy vazifalari.",
};

export default function KabinetPage() {
  return <DashboardClient />;
}
