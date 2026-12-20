"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  COURSES,
  type CourseLevel,
  type ExamType,
  type SubjectCategory,
} from "@/data/courses";
import { createClient } from "@/lib/supabase/client";

const categoryTabs: { label: string; value: "all" | SubjectCategory }[] = [
  { label: "Barchasi", value: "all" },
  { label: "Aniq fanlar", value: "Aniq fanlar" },
  { label: "Tillar", value: "Tillar" },
  { label: "Gumanitar fanlar", value: "Gumanitar fanlar" },
];

const examOptions: ("all" | ExamType)[] = [
  "all",
  "Abituriyent (DTM)",
  "Milliy sertifikat",
  "Attestatsiya",
  "Maktab va Talabalar",
];

const levelOptions: ("all" | CourseLevel)[] = [
  "all",
  "Boshlang'ich",
  "O'rta",
  "Chuqurlashtirilgan",
];

function getInitials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function CatalogClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    "all" | SubjectCategory
  >("all");
  const [examFilter, setExamFilter] = useState<"all" | ExamType>("all");
  const [levelFilter, setLevelFilter] = useState<"all" | CourseLevel>("all");
  const [priceOverrides, setPriceOverrides] = useState<Record<string, string>>(
    {}
  );

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase
      .from("course_settings")
      .select("course_slug, price_label")
      .then(({ data }) => {
        if (data) {
          const map: Record<string, string> = {};
          for (const row of data) map[row.course_slug] = row.price_label;
          setPriceOverrides(map);
        }
      });
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: COURSES.length };
    for (const c of COURSES) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (activeCategory !== "all" && course.category !== activeCategory) {
        return false;
      }
      if (examFilter !== "all" && course.examType !== examFilter) {
        return false;
      }
      if (levelFilter !== "all" && course.level !== levelFilter) {
        return false;
      }
      if (q) {
        const haystack =
          `${course.name} ${course.title} ${course.shortDesc} ${course.category} ${course.examType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, activeCategory, examFilter, levelFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    activeCategory !== "all" ||
    examFilter !== "all" ||
    levelFilter !== "all";

  function resetFilters() {
    setSearchQuery("");
    setActiveCategory("all");
    setExamFilter("all");
    setLevelFilter("all");
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* HEADER & SEARCH CARD */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
              Fanlar katalogi
            </h1>
            <p className="text-base text-on-surface-variant mt-1">
              Imron Yuksalish platformasining 6 ta asosiy fani bo&apos;yicha video
              darslar, interaktiv testlar va imtihonga tayyorgarlik kurslari.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-secondary bg-secondary-container px-3.5 py-1.5 rounded-full tabular-nums self-start">
            {filteredCourses.length} ta fan mavjud
          </span>
        </div>

        {/* Search Input + Dropdown Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="relative lg:col-span-6 flex items-center">
            <svg
              className="w-5 h-5 text-outline absolute left-4 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Qaysi fanni o'rganmoqchisiz? (masalan: Matematika, Ingliz tili...)"
              aria-label="Fan qidirish"
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm sm:text-base placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value as "all" | ExamType)}
              aria-label="Imtihon turi bo'yicha filtrlash"
              className="w-full px-3.5 py-3 rounded-lg border border-outline-variant bg-surface-lowest text-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            >
              {examOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "all" ? "Imtihon turi: Barchasi" : opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value as "all" | CourseLevel)
              }
              aria-label="Daraja bo'yicha filtrlash"
              className="w-full px-3.5 py-3 rounded-lg border border-outline-variant bg-surface-lowest text-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            >
              {levelOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "all" ? "Daraja: Barchasi" : opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Tabs + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant">
          <div
            role="tablist"
            aria-label="Fan yo'nalishlari"
            className="flex flex-wrap items-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.value;
              const count = categoryCounts[tab.value] || 0;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.value)}
                  className={
                    isActive
                      ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold transition-colors"
                      : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold transition-colors"
                  }
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-secondary hover:text-primary transition-colors"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </section>

      {/* DEMO DATA NOTICE */}
      <div className="text-xs text-on-surface-variant bg-surface-low border border-outline-variant rounded-xl px-4 py-3 flex items-center justify-between gap-4">
        <span>
          <strong>Eslatma:</strong> Hozirgi kurs narxlari, darslar soni va
          reytinglar <em>namuna (demo)</em> ma&apos;lumotlaridir. Keyingi
          bosqichlarda ma&apos;lumotlar bazasi va Admin panel orqali ularni
          o&apos;zingiz oson o&apos;zgartira olasiz.
        </span>
      </div>

      {/* SUBJECTS GRID */}
      <section aria-label="Kurslar ro'yxati">
        {filteredCourses.length === 0 ? (
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-display text-lg font-bold text-primary">
              Mos fan topilmadi
            </p>
            <p className="text-sm text-on-surface-variant">
              Qidiruv so&apos;zi yoki filtrlarni o&apos;zgartirib ko&apos;ring.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold transition-colors"
            >
              Barcha fanlarni ko&apos;rsatish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredCourses.map((course) => (
              <article
                key={course.slug}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-secondary transition-colors duration-150"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary-container text-tertiary text-xs font-semibold">
                      {course.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning-container text-warning text-xs font-semibold tabular-nums">
                      ★ {course.rating}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-bold text-primary">
                      {course.name}
                    </h2>
                    <p className="text-sm text-on-surface-variant leading-relaxed mt-1.5">
                      {course.shortDesc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-surface-low text-on-surface-variant">
                      {course.examType}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-surface-low text-on-surface-variant">
                      {course.level}
                    </span>
                  </div>

                  {/* Instructor Row */}
                  <div className="flex items-center gap-2.5 pt-1">
                    {course.teacher.avatar ? (
                      <Image
                        src={course.teacher.avatar}
                        alt={course.teacher.name}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover border border-outline-variant shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold shrink-0">
                        {getInitials(course.name)}
                      </div>
                    )}
                    <span className="text-xs font-medium text-on-surface truncate">
                      {course.teacher.role}
                    </span>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-outline-variant text-xs text-on-surface-variant tabular-nums">
                    <div>
                      <span className="font-semibold text-primary">
                        {course.lessonsCount}
                      </span>{" "}
                      dars
                    </div>
                    <div>
                      <span className="font-semibold text-primary">
                        {course.testsCount}
                      </span>{" "}
                      test
                    </div>
                    <div>
                      <span className="font-semibold text-primary">
                        {course.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Price & CTA */}
                <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
                  <span className="font-display text-base font-bold text-primary tabular-nums">
                    {priceOverrides[course.slug] || course.priceLabel}
                  </span>
                  <Link
                    href={`/kurslar/${course.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors duration-150 text-sm font-semibold"
                  >
                    <span>Kursni ko&apos;rish</span>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
