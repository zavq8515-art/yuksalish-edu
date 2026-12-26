"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  fetchLiveCourses,
  mapStaticToLiveCourses,
  type LiveCourse,
} from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";

interface PaymentSettings {
  card_number: string;
  card_holder: string;
  bank_name: string;
  support_telegram: string;
  instructions: string;
}

interface MyPaymentRequest {
  id: string;
  course_slug: string;
  amount_label: string;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
}

const DEFAULT_SETTINGS: PaymentSettings = {
  card_number: "8600 0000 0000 0000",
  card_holder: "IMRON YUKSALISH",
  bank_name: "Uzcard / Humo",
  support_telegram: "@imronyuksalish_uz",
  instructions:
    "Karta raqamiga to'lov qiling, chek skrinshotini yuklang va yuboring. Administrator tekshirib kursingizni ochib beradi.",
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi"));
    reader.readAsDataURL(file);
  });
}

export default function PaymentClient() {
  const [courses, setCourses] = useState<LiveCourse[]>(() =>
    mapStaticToLiveCourses()
  );
  const [selectedSlug, setSelectedSlug] = useState("matematika");
  const [priceOverrides, setPriceOverrides] = useState<Record<string, string>>(
    {}
  );
  const [settings, setSettings] = useState<PaymentSettings>(DEFAULT_SETTINGS);
  const [copiedCard, setCopiedCard] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");

  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [myRequests, setMyRequests] = useState<MyPaymentRequest[]>([]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    async function loadData() {
      // 0. Live courses list
      const liveCourses = await fetchLiveCourses();
      if (liveCourses.length > 0) {
        setCourses(liveCourses);
        setSelectedSlug((prev) =>
          liveCourses.some((c) => c.slug === prev) ? prev : liveCourses[0].slug
        );
      }

      // 1. Live course prices
      const { data: csRows } = await supabase!
        .from("course_settings")
        .select("course_slug, price_label");
      if (csRows) {
        const map: Record<string, string> = {};
        for (const r of csRows) map[r.course_slug] = r.price_label;
        setPriceOverrides(map);
      }

      // 2. Live payment card settings
      const { data: psRow } = await supabase!
        .from("payment_settings")
        .select(
          "card_number, card_holder, bank_name, support_telegram, instructions"
        )
        .eq("id", 1)
        .maybeSingle();
      if (psRow) setSettings(psRow);

      // 3. Logged-in user + their payment history
      const { data: authData } = await supabase!.auth.getUser();
      if (!authData.user) return;

      setUserId(authData.user.id);
      setStudentEmail(authData.user.email ?? "");
      const metaName =
        typeof authData.user.user_metadata?.full_name === "string"
          ? authData.user.user_metadata.full_name
          : authData.user.email?.split("@")[0] || "O'quvchi";
      setStudentName(metaName);

      const { data: reqRows } = await supabase!
        .from("payment_requests")
        .select("id, course_slug, amount_label, status, admin_note, created_at")
        .eq("user_id", authData.user.id)
        .order("created_at", { ascending: false });
      if (reqRows) setMyRequests(reqRows as MyPaymentRequest[]);
    }

    loadData();
  }, []);

  const selectedCourse =
    courses.find((c) => c.slug === selectedSlug) ?? courses[0];
  const currentPrice =
    priceOverrides[selectedCourse.slug] || selectedCourse.priceLabel;

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Iltimos, faqat rasm (JPG, PNG) formatidagi chek yuklang.");
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setReceiptDataUrl(compressed);
    } catch {
      setErrorMsg("Rasmni qayta ishlashda xatolik yuz berdi.");
    }
  }

  function handleCopyCard() {
    navigator.clipboard.writeText(settings.card_number.replace(/\s+/g, ""));
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!userId) {
      setErrorMsg("To'lov chekini yuborish uchun avval hisobingizga kiring.");
      return;
    }
    if (!receiptDataUrl) {
      setErrorMsg("Iltimos, to'lov cheki rasmini (skrinshotini) yuklang.");
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setSubmitting(true);
    const { data, error } = await supabase
      .from("payment_requests")
      .insert({
        user_id: userId,
        student_name: studentName,
        student_email: studentEmail,
        phone: phone.trim(),
        course_slug: selectedCourse.slug,
        amount_label: currentPrice,
        receipt_image: receiptDataUrl,
        note: note.trim() || null,
        status: "pending",
      })
      .select("id, course_slug, amount_label, status, admin_note, created_at")
      .single();
    setSubmitting(false);

    if (error) {
      setErrorMsg(
        "Chekni yuborishda xatolik (avval SQL jadvallarini ishga tushiring): " +
          error.message
      );
      return;
    }

    if (data) {
      setMyRequests((prev) => [data as MyPaymentRequest, ...prev]);
    }
    setPhone("");
    setNote("");
    setReceiptDataUrl(null);
    setSuccessMsg(
      "To'lov chekingiz qabul qilindi! Administrator tasdiqlashi bilan kursingiz avtomatik ochiladi."
    );
  }

  function getCourseName(slug: string) {
    return courses.find((c) => c.slug === slug)?.name || slug;
  }

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
          Imron Yuksalish • Karta orqali to&apos;lov va chek yuborish
        </span>
        <h1 className="font-display text-3xl font-bold text-primary">
          Kursga yozilish va to&apos;lov
        </h1>
        <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl">
          {settings.instructions}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Receipt Upload Form */}
        <section className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
          {!userId && (
            <div className="p-4 rounded-xl bg-warning-container border border-warning/30 text-sm text-warning flex flex-wrap items-center justify-between gap-3">
              <span>Chek yuborish uchun avval tizimga kiring.</span>
              <Link
                href="/kirish"
                className="px-4 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold"
              >
                Kirish →
              </Link>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-error-container text-error text-sm">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-xl bg-success-container text-success text-sm font-medium">
              ✓ {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-course"
                className="text-sm font-semibold text-primary"
              >
                1. Qaysi kurs uchun to&apos;lov qilyapsiz?
              </label>
              <select
                id="pay-course"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="px-4 py-3 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
              >
                {courses.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} — {priceOverrides[c.slug] || c.priceLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-phone"
                className="text-sm font-semibold text-primary"
              >
                2. Telefon raqamingiz yoki Telegram
              </label>
              <input
                id="pay-phone"
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="px-4 py-3 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-receipt"
                className="text-sm font-semibold text-primary"
              >
                3. To&apos;lov cheki rasmini (skrinshot) yuklang
              </label>
              <input
                id="pay-receipt"
                type="file"
                accept="image/*"
                required
                onChange={handleFileChange}
                className="px-4 py-3 rounded-lg border border-dashed border-secondary bg-surface text-sm text-on-surface cursor-pointer"
              />
              {receiptDataUrl && (
                <div className="mt-2 p-2 rounded-xl border border-outline-variant bg-surface-low">
                  <p className="text-xs font-semibold text-success mb-2">
                    ✓ Chek yuklandi (ko&apos;rinishi):
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={receiptDataUrl}
                    alt="Yuklangan to'lov cheki"
                    className="max-h-56 rounded-lg object-contain mx-auto"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-note"
                className="text-sm font-semibold text-primary"
              >
                Qo&apos;shimcha izoh (ixtiyoriy)
              </label>
              <input
                id="pay-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Masalan: Click orqali o'tkazdim"
                className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !userId}
              className="w-full py-3.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-50 text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? "Yuborilmoqda..." : "To'lov chekini yuborish"}
            </button>
          </form>
        </section>

        {/* RIGHT: Card Requisites + Summary */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="cinema-banner text-on-surface p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-brand-secondary">
                To&apos;lov uchun rasmiy karta
              </span>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-surface-low border border-outline-variant text-on-surface-variant">
                {settings.bank_name}
              </span>
            </div>

            <div className="space-y-1">
              <p className="font-mono text-xl sm:text-2xl font-bold tracking-wider text-on-surface">
                {settings.card_number}
              </p>
              <p className="text-xs text-on-surface-variant">
                Karta egasi: <strong className="text-on-surface">{settings.card_holder}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyCard}
              className="btn-coral w-full py-2.5 text-xs sm:text-sm cursor-pointer"
            >
              {copiedCard ? "✓ Karta raqami nusxalandi!" : "Karta raqamini nusxalash"}
            </button>

            <p className="text-xs text-on-surface-variant pt-2 border-t border-outline-variant">
              Savollar uchun Telegram: <strong className="text-on-surface">{settings.support_telegram}</strong>
            </p>
          </div>

          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
            <h2 className="font-display text-base font-bold text-primary">
              Tanlangan kurs xulosasi
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Fan:</span>
                <strong className="text-primary">{selectedCourse.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">To&apos;lov summasi:</span>
                <strong className="font-mono text-secondary">
                  {currentPrice}
                </strong>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* MY PAYMENT REQUESTS HISTORY */}
      {myRequests.length > 0 && (
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            Yuborgan to&apos;lov cheklarim ({myRequests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-sm text-primary">
                    {getCourseName(req.course_slug)} — {req.amount_label}
                  </strong>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      req.status === "approved"
                        ? "bg-success-container text-success"
                        : req.status === "rejected"
                        ? "bg-error-container text-error"
                        : "bg-warning-container text-warning"
                    }`}
                  >
                    {req.status === "approved"
                      ? "✓ Tasdiqlangan"
                      : req.status === "rejected"
                      ? "✕ Rad etilgan"
                      : "⏳ Kutilmoqda"}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Sana: {new Date(req.created_at).toLocaleString("uz-UZ")}
                </p>
                {req.admin_note && (
                  <p className="text-xs text-on-surface">
                    Admin izohi: {req.admin_note}
                  </p>
                )}
                {req.status === "approved" && (
                  <Link
                    href={`/darslar/${req.course_slug}`}
                    className="text-xs font-semibold text-secondary hover:text-primary mt-1"
                  >
                    Dars xonasiga o&apos;tish →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
