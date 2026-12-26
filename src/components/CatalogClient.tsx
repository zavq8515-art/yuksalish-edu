"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  fetchLiveCourses,
  mapStaticToLiveCourses,
  type LiveCourse,
} from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";

function getInitials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

interface FieldVisual {
  accent: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
}

function getFieldVisual(slug: string, category: string): FieldVisual {
  const key = `${slug} ${category}`.toLowerCase();

  if (key.includes("matem")) {
    return {
      accent: "#6C5CE7",
      bg: "rgba(108, 92, 231, 0.16)",
      border: "rgba(108, 92, 231, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h6M7 4v6M14 7h6M4 17l6-6m0 6l-6-6M14 15h6M14 19h6" />
        </svg>
      ),
    };
  }
  if (key.includes("fizik")) {
    return {
      accent: "#00D4C8",
      bg: "rgba(0, 212, 200, 0.15)",
      border: "rgba(0, 212, 200, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <circle cx="12" cy="12" r="2.2" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" />
        </svg>
      ),
    };
  }
  if (key.includes("ona-tili") || key.includes("adabiyot")) {
    return {
      accent: "#FF6B5E",
      bg: "rgba(255, 107, 94, 0.15)",
      border: "rgba(255, 107, 94, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    };
  }
  if (key.includes("tarix")) {
    return {
      accent: "#FBBF24",
      bg: "rgba(251, 191, 36, 0.15)",
      border: "rgba(251, 191, 36, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    };
  }
  if (key.includes("til") || key.includes("ingliz") || key.includes("rus")) {
    return {
      accent: "#34D399",
      bg: "rgba(52, 211, 153, 0.15)",
      border: "rgba(52, 211, 153, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
      ),
    };
  }
  if (key.includes("it") || key.includes("dastur") || key.includes("python")) {
    return {
      accent: "#00D4C8",
      bg: "rgba(0, 212, 200, 0.15)",
      border: "rgba(0, 212, 200, 0.35)",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3m8-6l3 3-3 3M14 5l-4 14" />
        </svg>
      ),
    };
  }
  return {
    accent: "#A29BFE",
    bg: "rgba(162, 155, 254, 0.15)",
    border: "rgba(162, 155, 254, 0.35)",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  };
}

export default function CatalogClient() {
  const [courses, setCourses] = useState<LiveCourse[]>(() =>
    mapStaticToLiveCourses()
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [examFilter, setExamFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [teachersMap, setTeachersMap] = useState<
    Record<string, { name: string; role: string; avatar: string | null }>
  >({});
  const [lessonCounts, setLessonCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function loadAll() {
      const live = await fetchLiveCourses();
      setCourses(live);

      const supabase = createClient();
      if (!supabase) return;

      const [teachersRes, lessonsRes] = await Promise.all([
        supabase
          .from("course_teachers")
          .select("course_slug, teacher_name, teacher_role, avatar_url"),
        supabase.from("lessons").select("course_slug"),
      ]);

      if (teachersRes.data) {
        const tMap: Record<
          string,
          { name: string; role: string; avatar: string | null }
        > = {};
        for (const row of teachersRes.data) {
          tMap[row.course_slug] = {
            name: row.teacher_name,
            role: row.teacher_role,
            avatar: row.avatar_url || null,
          };
        }
        setTeachersMap(tMap);
      }

      if (lessonsRes.data) {
        const lCounts: Record<string, number> = {};
        for (const row of lessonsRes.data) {
          lCounts[row.course_slug] = (lCounts[row.course_slug] || 0) + 1;
        }
        setLessonCounts(lCounts);
      }
    }

    loadAll();
  }, []);

  const categoryTabs = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.category)));
    return [
      { label: "Barchasi", value: "all" },
      ...unique.map((cat) => ({ label: cat, value: cat })),
    ];
  }, [courses]);

  const examOptions = useMemo(() => {
    return ["all", ...Array.from(new Set(courses.map((c) => c.examType)))];
  }, [courses]);

  const levelOptions = useMemo(() => {
    return ["all", ...Array.from(new Set(courses.map((c) => c.level)))];
  }, [courses]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: courses.length };
    for (const c of courses) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    }
    return counts;
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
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
  }, [courses, searchQuery, activeCategory, examFilter, levelFilter]);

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
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      {/* HEADER & SEARCH CARD */}
      <section className="cinema-banner p-6 lg:p-10 flex flex-col gap-6 animate-reveal">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-brand-secondary mb-2">
              Fanlar va zamonaviy kasblar
            </span>
            <h1 className="font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold text-on-surface leading-tight">
              Fanlar va kurslar katalogi
            </h1>
            <p className="text-base text-on-surface-variant mt-2">
              O&apos;zingizga mos fan, kasb yoki yo&apos;nalishni tanlang va
              o&apos;rganishni boshlang.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-brand-secondary px-3.5 py-1.5 rounded-full bg-tertiary-container tabular-nums self-start md:self-auto">
            {filteredCourses.length} ta kurs mavjud
          </span>
        </div>

        {/* Search + Dropdown Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Fan, kasb yoki mavzu nomi bo'yicha qidiring..."
              aria-label="Kurs qidirish"
              className="w-full px-4 py-3 rounded-xl border border-outline-variant text-sm"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              aria-label="Yo'nalish turi bo'yicha filtrlash"
              className="w-full px-3.5 py-3 rounded-xl border border-outline-variant text-sm"
            >
              {examOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "all" ? "Yo'nalish: Barchasi" : opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label="Daraja bo'yicha filtrlash"
              className="w-full px-3.5 py-3 rounded-xl border border-outline-variant text-sm"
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
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
          <div
            role="tablist"
            aria-label="Yo'nalishlar"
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
                      ? "px-4 py-2 rounded-xl bg-brand-primary text-on-surface text-sm font-semibold transition-all duration-200 cursor-pointer shadow-[0_0_20px_-6px_rgba(108,92,231,0.75)]"
                      : "px-4 py-2 rounded-xl bg-surface-lowest/70 border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-brand-primary/40 text-sm font-medium transition-colors cursor-pointer"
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
              className="text-sm font-semibold text-brand-secondary hover:text-on-surface transition-colors cursor-pointer"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </section>

      {/* ASYMMETRIC BENTO GRID OF COURSES */}
      <section aria-label="Kurslar ro'yxati">
        {filteredCourses.length === 0 ? (
          <div className="premium-card p-12 text-center flex flex-col items-center gap-3">
            <p className="font-display text-lg font-bold text-on-surface">
              Mos kurs topilmadi
            </p>
            <p className="text-sm text-on-surface-variant">
              Qidiruv so&apos;zi yoki filtrlarni o&apos;zgartirib ko&apos;ring.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 btn-coral px-6 py-2.5 text-sm cursor-pointer"
            >
              Barcha kurslarni ko&apos;rsatish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6 items-stretch">
            {filteredCourses.map((course, idx) => {
              const liveTeacher = teachersMap[course.slug];
              const teacherAvatar =
                liveTeacher?.avatar || course.teacher.avatar;
              const teacherLabel = liveTeacher?.name || course.teacher.role;
              const realLessonsCount = lessonCounts[course.slug] || 0;
              const visual = getFieldVisual(course.slug, course.category);
              // Asymmetric bento rhythm: first 2 cards span 3 cols each, next 3 span 2 cols each, repeating
              const bentoSpan =
                idx % 5 < 2 ? "md:col-span-3" : "md:col-span-2";

              return (
                <article
                  key={course.slug}
                  className={`premium-card premium-card-hover p-6 sm:p-7 flex flex-col justify-between gap-6 ${bentoSpan}`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: visual.bg,
                            border: `1px solid ${visual.border}`,
                            color: visual.accent,
                          }}
                        >
                          {visual.icon}
                        </div>
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: visual.bg,
                            color: visual.accent,
                          }}
                        >
                          {course.category}
                        </span>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface-variant text-xs font-semibold tabular-nums">
                        {realLessonsCount} ta dars
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-bold text-on-surface">
                        {course.name}
                      </h2>
                      <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed mt-2">
                        {course.shortDesc}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-surface-low border border-outline-variant text-on-surface-variant">
                        {course.examType}
                      </span>
                      <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-surface-low border border-outline-variant text-on-surface-variant">
                        {course.level}
                      </span>
                    </div>

                    {/* Instructor Row */}
                    <div className="flex items-center gap-2.5 pt-1">
                      {teacherAvatar ? (
                        teacherAvatar.startsWith("/") ? (
                          <Image
                            src={teacherAvatar}
                            alt={teacherLabel}
                            width={34}
                            height={34}
                            className="w-8 h-8 rounded-full object-cover border border-outline-variant shrink-0"
                          />
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={teacherAvatar}
                            alt={teacherLabel}
                            className="w-8 h-8 rounded-full object-cover border border-outline-variant shrink-0 bg-surface-low"
                          />
                        )
                      ) : (
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                          style={{
                            backgroundColor: visual.bg,
                            color: visual.accent,
                          }}
                        >
                          {getInitials(course.name)}
                        </div>
                      )}
                      <span className="text-xs font-medium text-on-surface-variant truncate">
                        {teacherLabel}
                      </span>
                    </div>
                  </div>

                  {/* Footer Price & CTA */}
                  <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
                    <span className="font-display text-base font-bold text-on-surface tabular-nums">
                      {course.priceLabel}
                    </span>
                    <Link
                      href={`/kurslar/${course.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary text-on-surface hover:bg-electric-blue transition-colors duration-150 text-xs sm:text-sm font-semibold"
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
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
