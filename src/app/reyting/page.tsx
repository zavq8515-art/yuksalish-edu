import type { Metadata } from "next";
import LeaderboardClient from "@/components/LeaderboardClient";

export const metadata: Metadata = {
  title: "Top 100 Reyting — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Har bir fan va yo'nalish bo'yicha eng faol Top 100 o'quvchilar reytingi.",
};

export default function ReytingPage() {
  return <LeaderboardClient />;
}
