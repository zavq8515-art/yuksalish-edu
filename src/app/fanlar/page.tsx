import type { Metadata } from "next";
import CatalogClient from "@/components/CatalogClient";

export const metadata: Metadata = {
  title: "Fanlar katalogi — Imron Yuksalish (imron-yuksalish.uz)",
  description:
    "Matematika, Fizika, Ona tili va adabiyot, Tarix, Rus tili va Ingliz tili kurslari katalogi — qidiruv va filtrlash.",
};

export default function FanlarPage() {
  return <CatalogClient />;
}
