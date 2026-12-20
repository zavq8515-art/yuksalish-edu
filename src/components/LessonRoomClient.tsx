"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Course } from "@/data/courses";
import { createClient } from "@/lib/supabase/client";
import { getEmbedVideoUrl } from "@/lib/video";

interface LessonItem {
  id: string;
  moduleNumber: number;
  moduleTitle: string;
  moduleSummary: string;
  title: string;
  duration: string;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  homeworkPrompt?: string | null;
  isFromDb?: boolean;
}

export default function LessonRoomClient({ course }: { course: Course }) {
  const staticLessons: LessonItem[] = useMemo(() => {
    const items: LessonItem[] = [];
    for (const mod of course.modules) {
      mod.sampleLessons.forEach((lesson, index) => {
        items.push({
          id: `${course.slug}-m${mod.number}-l${index + 1}`,
          moduleNumber: mod.number,
          moduleTitle: mod.title,
          moduleSummary: mod.summary,
          title: lesson.title,
          duration: lesson.duration,
        });
      });
    }
    return items;
  }, [course]);

  const [dbLessons, setDbLessons] = useState<LessonItem[]>([]);
  const allLessons = useMemo(
    () => [...dbLessons, ...staticLessons],
    [dbLessons, staticLessons]
  );

  const [activeLessonId, setActiveLessonId] = useState(
    staticLessons[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<"tavsif" | "pdf" | "vazifa">(
    "tavsif"
  );
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [homeworkText, setHomeworkText] = useState("");
  const [submittedHomeworks, setSubmittedHomeworks] = useState<
    Record<string, string>
  >({});
  const [savingHw, setSavingHw] = useState(false);

  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0];
  const embedVideoUrl = getEmbedVideoUrl(activeLesson?.videoUrl);

  useEffect(() => {
    // 1. Load local fallback first
    try {
      const savedCompleted = localStorage.getItem(
        "ostonovalar_completed_lessons"
      );
      if (savedCompleted) {
        const parsed = JSON.parse(savedCompleted) as Record<string, string[]>;
        setCompletedIds(parsed[course.slug] || []);
      }

      const savedHw = localStorage.getItem("ostonovalar_homeworks");
      if (savedHw) {
        setSubmittedHomeworks(JSON.parse(savedHw));
      }
    } catch {
      // ignore
    }

    // 2. Load live Supabase data (lessons, progress, homework)
    const supabase = createClient();
    if (!supabase) return;

    async function loadFromSupabase() {
      const { data: lessonRows } = await supabase!
        .from("lessons")
        .select(
          "id, module_number, title, video_url, pdf_url, description, homework_prompt"
        )
        .eq("course_slug", course.slug)
        .order("created_at", { ascending: false });

      if (lessonRows && lessonRows.length > 0) {
        const mapped: LessonItem[] = lessonRows.map((row) => ({
          id: `db-${row.id}`,
          moduleNumber: row.module_number || 1,
          moduleTitle: "Imron Yuksalish video darsi",
          moduleSummary:
            row.description ||
            `${course.name} fani bo'yicha o'qituvchi tomonidan yuklangan video dars.`,
          title: row.title,
          duration: "Video",
          videoUrl: row.video_url,
          pdfUrl: row.pdf_url,
          homeworkPrompt: row.homework_prompt,
          isFromDb: true,
        }));
        setDbLessons(mapped);
        setActiveLessonId(mapped[0].id);
      }

      const { data: authData } = await supabase!.auth.getUser();
      if (!authData.user) return;

      const { data: progressRows } = await supabase!
        .from("lesson_progress")
        .select("lesson_key")
        .eq("user_id", authData.user.id)
        .eq("course_slug", course.slug);

      if (progressRows) {
        setCompletedIds(progressRows.map((r) => r.lesson_key));
      }

      const { data: hwRows } = await supabase!
        .from("homework_submissions")
        .select("lesson_key, answer_text")
        .eq("user_id", authData.user.id)
        .eq("course_slug", course.slug)
        .order("submitted_at", { ascending: false });

      if (hwRows && hwRows.length > 0) {
        const hwMap: Record<string, string> = {};
        for (const r of hwRows) {
          if (!hwMap[r.lesson_key]) {
            hwMap[r.lesson_key] = r.answer_text;
          }
        }
        setSubmittedHomeworks((prev) => ({ ...prev, ...hwMap }));
      }
    }

    loadFromSupabase();
  }, [course.slug, course.name]);

  async function toggleCompleted(lessonId: string) {
    const alreadyDone = completedIds.includes(lessonId);
    const next = alreadyDone
      ? completedIds.filter((id) => id !== lessonId)
      : [...completedIds, lessonId];

    setCompletedIds(next);

    // Local sync
    try {
      const saved = localStorage.getItem("ostonovalar_completed_lessons");
      const parsed: Record<string, string[]> = saved ? JSON.parse(saved) : {};
      parsed[course.slug] = next;
      localStorage.setItem(
        "ostonovalar_completed_lessons",
        JSON.stringify(parsed)
      );
    } catch {
      // ignore
    }

    // Supabase sync
    const supabase = createClient();
    if (!supabase) return;
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return;

    if (alreadyDone) {
      await supabase
        .from("lesson_progress")
        .delete()
        .eq("user_id", authData.user.id)
        .eq("course_slug", course.slug)
        .eq("lesson_key", lessonId);
    } else {
      await supabase.from("lesson_progress").upsert(
        {
          user_id: authData.user.id,
          course_slug: course.slug,
          lesson_key: lessonId,
        },
        { onConflict: "user_id,course_slug,lesson_key" }
      );
    }
  }

  function handleDownloadNotes() {
    if (!activeLesson) return;
    const content = [
      `IMRON YUKSALISH (imron-yuksalish.uz)`,
      `Fan: ${course.name}`,
      `Modul: ${activeLesson.moduleNumber}-modul — ${activeLesson.moduleTitle}`,
      `Dars: ${activeLesson.title}`,
      ``,
      `--- DARS QISQACHA KONSPEKTI ---`,
      activeLesson.moduleSummary,
      ``,
      `Asosiy o'rganiladigan natijalar:`,
      ...course.outcomes.map((o, i) => `${i + 1}. ${o}`),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${course.slug}-${activeLesson.moduleNumber}-modul-konspekt.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleHomeworkSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeLesson || homeworkText.trim().length < 5) return;

    const answer = homeworkText.trim();
    const updated = {
      ...submittedHomeworks,
      [activeLesson.id]: answer,
    };
    setSubmittedHomeworks(updated);
    setHomeworkText("");
    setSavingHw(true);

    try {
      localStorage.setItem("ostonovalar_homeworks", JSON.stringify(updated));
    } catch {
      // ignore
    }

    const supabase = createClient();
    if (supabase) {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const studentName =
          typeof authData.user.user_metadata?.full_name === "string"
            ? authData.user.user_metadata.full_name
            : authData.user.email || "O'quvchi";

        await supabase.from("homework_submissions").insert({
          user_id: authData.user.id,
          student_name: studentName,
          course_slug: course.slug,
          lesson_key: activeLesson.id,
          lesson_title: activeLesson.title,
          answer_text: answer,
        });
      }
    }

    setSavingHw(false);
  }

  const progressPercent =
    allLessons.length > 0
      ? Math.round((completedIds.length / allLessons.length) * 100)
      : 0;

  const isCompleted = activeLesson
    ? completedIds.includes(activeLesson.id)
    : false;

  const existingSubmission = activeLesson
    ? submittedHomeworks[activeLesson.id]
    : undefined;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Top Breadcrumb + Progress Bar */}
      <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <Link href="/kabinet" className="hover:text-primary">
              Shaxsiy kabinet
            </Link>
            <span>/</span>
            <Link
              href={`/kurslar/${course.slug}`}
              className="hover:text-primary"
            >
              {course.name}
            </Link>
            <span>/</span>
            <span className="text-secondary">Dars xonasi</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-primary">
            {course.name} — Video darslar va materiallar
          </h1>
        </div>

        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-on-surface-variant">O&apos;zlashtirish</span>
              <span className="font-mono text-secondary tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN GRID: Video Player + Sidebar Lesson List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Video Player + Tabs */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Video Player Area */}
          <div className="bg-primary text-on-primary rounded-2xl overflow-hidden border border-primary-container">
            {embedVideoUrl ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={embedVideoUrl}
                  title={activeLesson?.title || "Video dars"}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="aspect-video w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-primary via-primary-container to-primary">
                <div className="w-16 h-16 rounded-full bg-secondary/90 flex items-center justify-center mb-4 shadow-lg">
                  <svg
                    className="w-8 h-8 text-on-secondary ml-1"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-container text-cyan-accent mb-2">
                  {activeLesson?.moduleNumber}-modul • Video dars pleyeri
                </span>
                <h2 className="font-display text-lg sm:text-2xl font-bold max-w-xl">
                  {activeLesson?.title}
                </h2>
                <p className="text-xs sm:text-sm text-on-primary-container mt-2 max-w-md">
                  O&apos;qituvchi paneli (<code>/oqituvchi</code>) orqali
                  YouTube yoki Vimeo havolasini qo&apos;shsangiz, haqiqiy video
                  aynan shu ekranda ijro etiladi!
                </p>
              </div>
            )}

            <div className="px-5 py-4 bg-primary-container/60 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-on-primary-container">
                {activeLesson?.isFromDb ? (
                  <span className="text-cyan-accent font-semibold">
                    ✓ Supabase bazasidan yuklangan dars
                  </span>
                ) : (
                  <>
                    Davomiyligi:{" "}
                    <strong className="font-mono text-on-primary">
                      {activeLesson?.duration}
                    </strong>
                  </>
                )}
              </div>
              {activeLesson && (
                <button
                  type="button"
                  onClick={() => toggleCompleted(activeLesson.id)}
                  className={
                    isCompleted
                      ? "px-4 py-2 rounded-lg bg-success text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                      : "px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                  }
                >
                  {isCompleted
                    ? "✓ Dars tugatildi"
                    : "Darsni tugatdim deb belgilash"}
                </button>
              )}
            </div>
          </div>

          {/* TABS: Tavsif / PDF / Uy vazifasi */}
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("tavsif")}
                className={
                  activeTab === "tavsif"
                    ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                    : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer"
                }
              >
                Dars tavsifi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={
                  activeTab === "pdf"
                    ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                    : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer"
                }
              >
                PDF va konspektlar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("vazifa")}
                className={
                  activeTab === "vazifa"
                    ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                    : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer"
                }
              >
                Uy vazifasi
              </button>
            </div>

            {activeTab === "tavsif" && activeLesson && (
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-primary">
                  {activeLesson.moduleNumber}-modul: {activeLesson.moduleTitle}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {activeLesson.moduleSummary}
                </p>
                <div className="pt-2">
                  <p className="text-xs font-semibold text-primary mb-2">
                    Ushbu kurs yakunida o&apos;rganasiz:
                  </p>
                  <ul className="space-y-1.5 text-sm text-on-surface-variant">
                    {course.outcomes.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "pdf" && activeLesson && (
              <div className="space-y-4">
                {activeLesson.pdfUrl && (
                  <div className="p-4 rounded-xl bg-secondary-container border border-secondary/30 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-display font-bold text-sm text-on-secondary-container">
                        O&apos;qituvchi yuklagan PDF material
                      </p>
                      <p className="text-xs text-on-secondary-container/80 mt-0.5">
                        {activeLesson.title}
                      </p>
                    </div>
                    <a
                      href={activeLesson.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-xs sm:text-sm font-semibold transition-colors"
                    >
                      PDF ni ochish ↗
                    </a>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-sm text-primary">
                      {activeLesson.moduleNumber}-modul konspekti —{" "}
                      {course.name}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Imron Yuksalish o&apos;quv qo&apos;llanmasi
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadNotes}
                    className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Konspektni yuklab olish
                  </button>
                </div>
              </div>
            )}

            {activeTab === "vazifa" && activeLesson && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-1">
                  <p className="text-xs font-semibold text-secondary">
                    Topshiriq ({activeLesson.moduleNumber}-modul)
                  </p>
                  <p className="text-sm font-semibold text-primary">
                    {activeLesson.homeworkPrompt ||
                      `"${activeLesson.title}" mavzusi bo'yicha eng muhim xulosa va yechimlaringizni yozib topshiring.`}
                  </p>
                </div>

                {existingSubmission && (
                  <div className="p-4 rounded-xl bg-success-container border border-success/30 text-sm text-success space-y-1">
                    <p className="font-semibold">
                      ✓ Uy vazifangiz topshirildi:
                    </p>
                    <p className="text-on-surface">{existingSubmission}</p>
                  </div>
                )}

                <form onSubmit={handleHomeworkSubmit} className="space-y-3">
                  <textarea
                    rows={4}
                    required
                    minLength={5}
                    value={homeworkText}
                    onChange={(e) => setHomeworkText(e.target.value)}
                    placeholder="Javobingizni shu yerga yozing..."
                    className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                  />
                  <button
                    type="submit"
                    disabled={savingHw}
                    className="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {savingHw ? "Saqlanmoqda..." : "Uy vazifasini topshirish"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR: Lesson Playlist */}
        <aside className="lg:col-span-4 bg-surface-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-primary">
              Darslar ro&apos;yxati
            </h2>
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              {completedIds.length}/{allLessons.length}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {allLessons.map((lesson) => {
              const isCurrent = lesson.id === activeLesson?.id;
              const isDone = completedIds.includes(lesson.id);

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={
                    isCurrent
                      ? "w-full text-left p-3.5 rounded-xl bg-secondary-container border border-secondary text-on-secondary-container flex items-start justify-between gap-3 cursor-pointer"
                      : "w-full text-left p-3.5 rounded-xl bg-surface-low border border-transparent hover:border-outline-variant text-on-surface flex items-start justify-between gap-3 cursor-pointer transition-colors"
                  }
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-on-surface-variant">
                        {lesson.moduleNumber}-modul
                      </span>
                      {lesson.isFromDb && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-tertiary-container text-tertiary">
                          Yangi
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold leading-snug">
                      {lesson.title}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                      {lesson.duration}
                    </span>
                    {isDone && (
                      <span className="text-[11px] font-bold text-success">
                        ✓ Tugadi
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </main>
  );
}
