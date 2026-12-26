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
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* HEADER & SEARCH CARD */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
              Fanlar va kurslar katalogi
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant mt-1">
              O&apos;zingizga mos fan, kasb yoki yo&apos;nalishni tanlang va
              o&apos;rganishni boshlang.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-secondary tabular-nums">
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
              className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-lowest text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              aria-label="Yo'nalish turi bo'yicha filtrlash"
              className="w-full px-3.5 py-3 rounded-lg border border-outline-variant bg-surface-lowest text-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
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
                      ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold transition-colors cursor-pointer"
                      : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold transition-colors cursor-pointer"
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
              className="text-sm font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </section>

      {/* SUBJECTS GRID */}
      <section aria-label="Kurslar ro'yxati">
        {filteredCourses.length === 0 ? (
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-display text-lg font-bold text-primary">
              Mos kurs topilmadi
            </p>
            <p className="text-sm text-on-surface-variant">
              Qidiruv so&apos;zi yoki filtrlarni o&apos;zgartirib ko&apos;ring.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold transition-colors cursor-pointer"
            >
              Barcha kurslarni ko&apos;rsatish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredCourses.map((course) => {
              const liveTeacher = teachersMap[course.slug];
              const teacherAvatar =
                liveTeacher?.avatar || course.teacher.avatar;
              const teacherLabel = liveTeacher?.name || course.teacher.role;
              const realLessonsCount = lessonCounts[course.slug] || 0;

              return (
                <article
                  key={course.slug}
                  className="bg-surface-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-secondary transition-colors duration-150"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary-container text-tertiary text-xs font-semibold">
                        {course.category}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-low text-on-surface-variant text-xs font-semibold tabular-nums">
                        {realLessonsCount} ta dars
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
                      {teacherAvatar ? (
                        teacherAvatar.startsWith("/") ? (
                          <Image
                            src={teacherAvatar}
                            alt={teacherLabel}
                            width={32}
                            height={32}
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
                        <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold shrink-0">
                          {getInitials(course.name)}
                        </div>
                      )}
                      <span className="text-xs font-medium text-on-surface truncate">
                        {teacherLabel}
                      </span>
                    </div>
                  </div>

                  {/* Footer Price & CTA */}
                  <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
                    <span className="font-display text-base font-bold text-primary tabular-nums">
                      {course.priceLabel}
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
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
