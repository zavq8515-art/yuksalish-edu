"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchLiveCourseBySlug, type LiveCourse } from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";
import { parseLessonMaterials } from "@/lib/materials";

interface LiveLessonRow {
  id: string;
  module_number: number;
  title: string;
  video_url: string | null;
  pdf_url: string | null;
  materials?: unknown;
  description?: string | null;
  created_at: string;
}

interface ModuleGroup {
  moduleNumber: number;
  lessons: LiveLessonRow[];
}

interface LiveTeacher {
  name: string;
  role: string;
  bio: string;
  avatar: string | null;
}

export default function CourseDetailLiveClient({
  slug,
  initialCourse,
}: {
  slug: string;
  initialCourse: LiveCourse | null;
}) {
  const [course, setCourse] = useState<LiveCourse | null>(initialCourse);
  const [livePrice, setLivePrice] = useState(
    initialCourse?.priceLabel || "290 000 so'm"
  );
  const [lessons, setLessons] = useState<LiveLessonRow[]>([]);
  const [liveTeacher, setLiveTeacher] = useState<LiveTeacher>({
    name: initialCourse?.teacher.name || "Imron Yuksalish ustozi",
    role: initialCourse?.teacher.role || "Fan o'qituvchisi",
    bio:
      initialCourse?.teacher.bio ||
      "Tajribali mutaxassis va amaliyotchi ustoz.",
    avatar: initialCourse?.teacher.avatar || null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function loadLiveData() {
      const resolvedCourse = await fetchLiveCourseBySlug(slug);
      if (resolvedCourse) {
        setCourse(resolvedCourse);
        setLivePrice(resolvedCourse.priceLabel);
        setLiveTeacher((prev) => ({
          name: resolvedCourse.teacher.name || prev.name,
          role: resolvedCourse.teacher.role || prev.role,
          bio: resolvedCourse.teacher.bio || prev.bio,
          avatar: resolvedCourse.teacher.avatar || prev.avatar,
        }));
      }

      if (!supabase) {
        setLoading(false);
        return;
      }

      const [priceRes, lessonsRes, teacherRes] = await Promise.all([
        supabase
          .from("course_settings")
          .select("price_label")
          .eq("course_slug", slug)
          .maybeSingle(),
        supabase
          .from("lessons")
          .select("*")
          .eq("course_slug", slug)
          .order("module_number", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("course_teachers")
          .select("teacher_name, teacher_role, teacher_bio, avatar_url")
          .eq("course_slug", slug)
          .maybeSingle(),
      ]);

      if (priceRes.data?.price_label) {
        setLivePrice(priceRes.data.price_label);
      }

      if (lessonsRes.data) {
        setLessons(lessonsRes.data as LiveLessonRow[]);
      }

      if (teacherRes.data) {
        setLiveTeacher({
          name:
            teacherRes.data.teacher_name ||
            resolvedCourse?.teacher.name ||
            "Imron Yuksalish ustozi",
          role:
            teacherRes.data.teacher_role ||
            resolvedCourse?.teacher.role ||
            "Fan o'qituvchisi",
          bio:
            teacherRes.data.teacher_bio ||
            resolvedCourse?.teacher.bio ||
            "Tajribali mutaxassis.",
          avatar:
            teacherRes.data.avatar_url ||
            resolvedCourse?.teacher.avatar ||
            null,
        });
      }

      setLoading(false);
    }

    loadLiveData();
  }, [slug]);

  if (!course && loading) {
    return (
      <main className="flex-1 flex items-center justify-center p-12 text-sm text-on-surface-variant">
        Kurs ma&apos;lumotlari yuklanmoqda...
      </main>
    );
  }

  if (!course) {
    return (
      <main className="flex-1 flex items-center justify-center p-12">
        <div className="max-w-md w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-primary">
            Kurs topilmadi
          </h1>
          <p className="text-sm text-on-surface-variant">
            Ushbu manzildagi kurs o&apos;chirilgan yoki hali yaratilmagan.
          </p>
          <Link
            href="/fanlar"
            className="inline-flex px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold"
          >
            Barcha fanlar va kurslarga qaytish
          </Link>
        </div>
      </main>
    );
  }

  // Group real lessons by module_number
  const moduleGroups: ModuleGroup[] = [];
  for (const lesson of lessons) {
    const modNum = lesson.module_number || 1;
    let group = moduleGroups.find((g) => g.moduleNumber === modNum);
    if (!group) {
      group = { moduleNumber: modNum, lessons: [] };
      moduleGroups.push(group);
    }
    group.lessons.push(lesson);
  }

  return (
    <main className="flex-1">
      {/* COURSE HERO BANNER */}
      <section className="bg-primary text-on-primary border-b border-primary-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            {/* Breadcrumb */}
            <nav
              aria-label="Sahifa yo'li"
              className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-on-primary-container"
            >
              <Link href="/" className="hover:text-on-primary transition-colors">
                Bosh sahifa
              </Link>
              <span>/</span>
              <Link
                href="/fanlar"
                className="hover:text-on-primary transition-colors"
              >
                Fanlar katalogi
              </Link>
              <span>/</span>
              <span>{course.category}</span>
              <span>/</span>
              <span className="text-on-primary">{course.name}</span>
            </nav>

            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-primary-container text-cyan-accent text-xs font-semibold">
                {course.examType}
              </span>
              <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold">
                Daraja: {course.level}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-on-primary leading-tight">
              {course.title}
            </h1>

            <p className="text-base sm:text-lg text-on-primary-container leading-relaxed max-w-prose">
              {course.fullDesc}
            </p>
          </div>

          {/* ENROLLMENT SIDEBAR CARD */}
          <aside className="lg:col-span-4 bg-surface-lowest text-on-surface border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-on-surface-variant">
                  Kurs narxi
                </span>
                <p className="font-display text-2xl sm:text-3xl font-bold text-primary tabular-nums mt-0.5">
                  {livePrice}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-success-container text-success text-xs font-semibold">
                To&apos;liq kirish
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 border-y border-outline-variant text-center">
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {loading ? "..." : `${moduleGroups.length} ta`}
                </p>
                <p className="text-xs text-on-surface-variant">Modul</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {loading ? "..." : `${lessons.length} ta`}
                </p>
                <p className="text-xs text-on-surface-variant">Dars</p>
              </div>
            </div>

            <Link
              href={`/darslar/${course.slug}`}
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors duration-150 text-sm font-semibold"
            >
              <span>Dars xonasiga o&apos;tish</span>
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

            <Link
              href="/tolov"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-lg border border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low transition-colors duration-150 text-sm font-semibold"
            >
              Kursga yozilish / To&apos;lov qilish
            </Link>
          </aside>
        </div>
      </section>

      {/* COURSE BODY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 flex flex-col gap-10">
          {/* WHAT STUDENTS WILL LEARN */}
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 lg:p-8 flex flex-col gap-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary">
              Nimalarni o&apos;rganasiz?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {course.outcomes.map((outcome) => (
                <div key={outcome} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-success-container text-success flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <p className="text-sm text-on-surface leading-relaxed">
                    {outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* LIVE CURRICULUM FROM SUPABASE */}
          <div id="dastur" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-primary">
                Kurs o&apos;quv dasturi
              </h2>
              {!loading && (
                <span className="text-sm text-on-surface-variant tabular-nums">
                  {moduleGroups.length} modul • {lessons.length} ta dars
                </span>
              )}
            </div>

            {loading ? (
              <div className="bg-surface-lowest border border-outline-variant rounded-xl p-8 text-center text-sm text-on-surface-variant">
                O&apos;quv dasturi yuklanmoqda...
              </div>
            ) : moduleGroups.length === 0 ? (
              <div className="bg-surface-lowest border border-outline-variant rounded-xl p-8 text-center space-y-2">
                <p className="font-display font-bold text-base text-primary">
                  Hozircha bu fanga darslar yuklanmagan
                </p>
                <p className="text-sm text-on-surface-variant">
                  Admin yoki o&apos;qituvchi yangi modul va darslarni
                  qo&apos;shishi bilan ular avtomatik ravishda shu yerda paydo
                  bo&apos;ladi.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {moduleGroups.map((group, idx) => (
                  <details
                    key={group.moduleNumber}
                    open={idx === 0}
                    className="bg-surface-lowest border border-outline-variant rounded-xl p-5 group"
                  >
                    <summary className="flex flex-wrap items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold">
                          {group.moduleNumber}-modul
                        </span>
                        <span className="font-display font-bold text-base text-primary">
                          {group.moduleNumber}-modul darslari
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm text-on-surface-variant tabular-nums">
                        {group.lessons.length} ta dars
                      </span>
                    </summary>

                    <div className="mt-4 pt-4 border-t border-outline-variant flex flex-col gap-2">
                      {group.lessons.map((lesson) => {
                        const filesCount = parseLessonMaterials(
                          lesson.materials,
                          lesson.pdf_url
                        ).length;

                        return (
                          <Link
                            key={lesson.id}
                            href={`/darslar/${course.slug}?dars=db-${lesson.id}`}
                            className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-surface-low hover:bg-secondary-container/60 border border-transparent hover:border-secondary/30 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-xs font-bold shrink-0">
                                ▶
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-primary truncate">
                                  {lesson.title}
                                </p>
                                {lesson.description && (
                                  <p className="text-xs text-on-surface-variant truncate">
                                    {lesson.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {filesCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-surface-lowest border border-outline-variant text-[11px] font-semibold text-on-surface-variant">
                                  📎 {filesCount} fayl
                                </span>
                              )}
                              <span className="text-xs font-semibold text-secondary">
                                Darsni ochish →
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* INSTRUCTOR PROFILE SIDEBAR */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-lg font-bold text-primary">
              Kurs o&apos;qituvchisi
            </h2>
            <div className="flex items-center gap-4">
              {liveTeacher.avatar ? (
                liveTeacher.avatar.startsWith("/") ? (
                  <Image
                    src={liveTeacher.avatar}
                    alt={liveTeacher.name}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={liveTeacher.avatar}
                    alt={liveTeacher.name}
                    className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0 bg-surface-low"
                  />
                )
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center font-display font-bold text-xl shrink-0">
                  {liveTeacher.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-display font-bold text-base text-primary">
                  {liveTeacher.name}
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {liveTeacher.role}
                </p>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
              {liveTeacher.bio}
            </p>
          </div>

          <div className="bg-surface-low border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
            <h3 className="font-display font-bold text-base text-primary">
              Kursga nimalar kiradi?
            </h3>
            <ul className="text-sm text-on-surface-variant space-y-2">
              <li>• Tizimli video darslar va modullar</li>
              <li>• PDF, Word, Excel va rasm materiallar</li>
              <li>• Uy vazifalari va o&apos;qituvchi tekshiruvi</li>
              <li>• Interaktiv testlar va elektron sertifikat</li>
            </ul>
          </div>
        </aside>
      </section>
    </main>
  );
}
