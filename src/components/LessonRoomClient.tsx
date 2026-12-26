"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { fetchLiveCourseBySlug, type LiveCourse } from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";
import { getEmbedVideoUrl } from "@/lib/video";
import {
  formatFileSize,
  getMaterialBadge,
  isImageMaterial,
  parseLessonMaterials,
  type LessonMaterial,
} from "@/lib/materials";

interface LessonItem {
  id: string;
  moduleNumber: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
  materials: LessonMaterial[];
  homeworkPrompt: string | null;
}

interface HomeworkSubmissionInfo {
  answerText: string;
  score: string | null;
  teacherFeedback: string | null;
  status: string | null;
}

interface LessonCommentItem {
  id: string;
  lesson_key: string;
  student_name: string;
  question_text: string;
  teacher_reply: string | null;
  replied_by_name: string | null;
  created_at: string;
}

export default function LessonRoomClient({
  slug,
  initialCourse,
}: {
  slug: string;
  initialCourse: LiveCourse | null;
}) {
  const [courseName, setCourseName] = useState(
    initialCourse?.name || slug
  );
  const course = { slug, name: courseName };
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<
    "tavsif" | "pdf" | "vazifa" | "savol"
  >("tavsif");
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [homeworkText, setHomeworkText] = useState("");
  const [submittedHomeworks, setSubmittedHomeworks] = useState<
    Record<string, HomeworkSubmissionInfo>
  >({});
  const [savingHw, setSavingHw] = useState(false);

  // Q&A Comments state
  const [comments, setComments] = useState<LessonCommentItem[]>([]);
  const [questionText, setQuestionText] = useState("");
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionNotice, setQuestionNotice] = useState<string | null>(null);

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0] ?? null;
  const embedVideoUrl = getEmbedVideoUrl(activeLesson?.videoUrl);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoadingLessons(false);
      return;
    }

    async function loadFromSupabase() {
      const resolvedCourse = await fetchLiveCourseBySlug(slug);
      if (resolvedCourse?.name) {
        setCourseName(resolvedCourse.name);
      }

      // 100% faqat Admin / O'qituvchi yuklagan haqiqiy darslarni modul tartibida olish
      const { data: lessonRows } = await supabase!
        .from("lessons")
        .select("*")
        .eq("course_slug", course.slug)
        .order("module_number", { ascending: true })
        .order("created_at", { ascending: true });

      if (lessonRows && lessonRows.length > 0) {
        const mapped: LessonItem[] = lessonRows.map((row) => ({
          id: `db-${row.id}`,
          moduleNumber: row.module_number || 1,
          title: row.title,
          description: row.description ?? null,
          videoUrl: row.video_url ?? null,
          materials: parseLessonMaterials(row.materials, row.pdf_url),
          homeworkPrompt: row.homework_prompt ?? null,
        }));
        setLessons(mapped);
        const requestedId =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("dars")
            : null;
        const matched = requestedId
          ? mapped.find((m) => m.id === requestedId)
          : null;
        setActiveLessonId(matched ? matched.id : mapped[0].id);
      } else {
        setLessons([]);
        setActiveLessonId("");
      }

      setLoadingLessons(false);

      // Load public Q&A comments for this course
      const { data: commentRows } = await supabase!
        .from("lesson_comments")
        .select(
          "id, lesson_key, student_name, question_text, teacher_reply, replied_by_name, created_at"
        )
        .eq("course_slug", course.slug)
        .order("created_at", { ascending: false });
      if (commentRows) {
        setComments(commentRows as LessonCommentItem[]);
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
        .select("lesson_key, answer_text, score, teacher_feedback, status")
        .eq("user_id", authData.user.id)
        .eq("course_slug", course.slug)
        .order("submitted_at", { ascending: false });

      if (hwRows && hwRows.length > 0) {
        const hwMap: Record<string, HomeworkSubmissionInfo> = {};
        for (const r of hwRows) {
          if (!hwMap[r.lesson_key]) {
            hwMap[r.lesson_key] = {
              answerText: r.answer_text,
              score: r.score ?? null,
              teacherFeedback: r.teacher_feedback ?? null,
              status: r.status ?? null,
            };
          }
        }
        setSubmittedHomeworks(hwMap);
      }
    }

    loadFromSupabase();
  }, [course.slug]);

  async function toggleCompleted(lessonId: string) {
    const alreadyDone = completedIds.includes(lessonId);
    const next = alreadyDone
      ? completedIds.filter((id) => id !== lessonId)
      : [...completedIds, lessonId];

    setCompletedIds(next);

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

  async function handleHomeworkSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeLesson || homeworkText.trim().length < 5) return;

    const answer = homeworkText.trim();
    const updated: Record<string, HomeworkSubmissionInfo> = {
      ...submittedHomeworks,
      [activeLesson.id]: {
        answerText: answer,
        score: null,
        teacherFeedback: null,
        status: "pending",
      },
    };
    setSubmittedHomeworks(updated);
    setHomeworkText("");
    setSavingHw(true);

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

  async function handleAskQuestion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeLesson || questionText.trim().length < 3) return;

    const supabase = createClient();
    if (!supabase) return;

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setQuestionNotice("Savol berish uchun avval tizimga kiring.");
      return;
    }

    setSavingQuestion(true);
    setQuestionNotice(null);

    const studentName =
      typeof authData.user.user_metadata?.full_name === "string" &&
      authData.user.user_metadata.full_name.trim()
        ? authData.user.user_metadata.full_name.trim()
        : authData.user.email || "O'quvchi";

    const { data, error } = await supabase
      .from("lesson_comments")
      .insert({
        course_slug: course.slug,
        lesson_key: activeLesson.id,
        lesson_title: activeLesson.title,
        user_id: authData.user.id,
        student_name: studentName,
        question_text: questionText.trim(),
      })
      .select(
        "id, lesson_key, student_name, question_text, teacher_reply, replied_by_name, created_at"
      )
      .single();

    setSavingQuestion(false);

    if (error) {
      setQuestionNotice("Savol yuborishda xatolik: " + error.message);
      return;
    }

    if (data) {
      setComments((prev) => [data as LessonCommentItem, ...prev]);
    }
    setQuestionText("");
    setQuestionNotice("✓ Savolingiz yuborildi! O'qituvchi tez orada javob beradi.");
  }

  const activeLessonComments = activeLesson
    ? comments.filter((c) => c.lesson_key === activeLesson.id)
    : [];

  const progressPercent =
    lessons.length > 0
      ? Math.round((completedIds.length / lessons.length) * 100)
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

      {/* LOADING STATE */}
      {loadingLessons ? (
        <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-12 text-center text-sm text-on-surface-variant">
          Darslar yuklanmoqda...
        </div>
      ) : lessons.length === 0 ? (
        /* CLEAN EMPTY STATE — 100% READY FOR OWNER'S REAL LESSONS */
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-10 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center font-display text-2xl font-bold">
            ▶
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="font-display text-xl font-bold text-primary">
              {course.name} faniga hali darslar yuklanmagan
            </h2>
            <p className="text-sm text-on-surface-variant">
              Tez orada o&apos;qituvchilarimizning video darslari, PDF
              materiallari va uy vazifalari shu yerda paydo bo&apos;ladi.
            </p>
          </div>
          <Link
            href="/fanlar"
            className="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold transition-colors"
          >
            Boshqa fanlarni ko&apos;rish
          </Link>
        </section>
      ) : (
        /* MAIN GRID: Video Player + Sidebar Lesson List */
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
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-container text-cyan-accent mb-2">
                    {activeLesson?.moduleNumber}-modul
                  </span>
                  <h2 className="font-display text-lg sm:text-2xl font-bold max-w-xl">
                    {activeLesson?.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-on-primary-container mt-2 max-w-md">
                    Ushbu darsga hali video havolasi biriktirilmagan.
                  </p>
                </div>
              )}

              <div className="px-5 py-4 bg-primary-container/60 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-on-primary-container font-semibold">
                  {activeLesson?.moduleNumber}-modul • {activeLesson?.title}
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
                  Fayllar va materiallar
                  {activeLesson && activeLesson.materials.length > 0
                    ? ` (${activeLesson.materials.length})`
                    : ""}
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
                <button
                  type="button"
                  onClick={() => setActiveTab("savol")}
                  className={
                    activeTab === "savol"
                      ? "px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                      : "px-4 py-2 rounded-lg bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer"
                  }
                >
                  Savol-javob
                  {activeLessonComments.length > 0
                    ? ` (${activeLessonComments.length})`
                    : ""}
                </button>
              </div>

              {activeTab === "tavsif" && activeLesson && (
                <div className="space-y-3">
                  <h3 className="font-display text-lg font-bold text-primary">
                    {activeLesson.moduleNumber}-modul: {activeLesson.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
                    {activeLesson.description ||
                      "Ushbu dars bo'yicha qo'shimcha tavsif kiritilmagan."}
                  </p>
                </div>
              )}

              {activeTab === "pdf" && activeLesson && (
                <div className="space-y-4">
                  {activeLesson.materials.length > 0 ? (
                    <div className="flex flex-col gap-3">
                      {activeLesson.materials.map((mat, idx) => {
                        const badge = getMaterialBadge(mat.name, mat.type);
                        const isImg = isImageMaterial(mat.name, mat.type);
                        const sizeLabel = formatFileSize(mat.size);

                        return (
                          <div
                            key={`${mat.url}-${idx}`}
                            className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-display font-bold text-sm text-primary truncate">
                                    {mat.name}
                                  </p>
                                  {sizeLabel && (
                                    <p className="text-xs text-on-surface-variant">
                                      Hajmi: {sizeLabel}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <a
                                href={mat.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={mat.name}
                                className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-xs sm:text-sm font-semibold transition-colors shrink-0"
                              >
                                Yuklab olish / Ochish ↗
                              </a>
                            </div>

                            {isImg && (
                              <a
                                href={mat.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={mat.url}
                                  alt={mat.name}
                                  className="max-h-72 rounded-lg border border-outline-variant object-contain bg-surface-lowest"
                                />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-on-surface-variant">
                      Ushbu darsga hozircha fayl yoki o&apos;quv material
                      biriktirilmagan.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "vazifa" && activeLesson && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-1">
                    <p className="text-xs font-semibold text-secondary">
                      Topshiriq ({activeLesson.moduleNumber}-modul)
                    </p>
                    <p className="text-sm font-semibold text-primary whitespace-pre-line">
                      {activeLesson.homeworkPrompt ||
                        `"${activeLesson.title}" mavzusi bo'yicha o'z xulosa va javoblaringizni yozib topshiring.`}
                    </p>
                  </div>

                  {existingSubmission && (
                    <div className="p-4 rounded-xl bg-success-container border border-success/30 text-sm space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-success">
                          {existingSubmission.status === "checked"
                            ? "✓ Uy vazifangiz o'qituvchi tomonidan tekshirildi"
                            : "✓ Uy vazifangiz topshirildi (tekshirilmoqda)"}
                        </p>
                        {existingSubmission.score && (
                          <span className="px-2.5 py-0.5 rounded-full bg-success text-white text-xs font-bold">
                            Baho: {existingSubmission.score}
                          </span>
                        )}
                      </div>
                      <p className="text-on-surface whitespace-pre-line">
                        {existingSubmission.answerText}
                      </p>
                      {existingSubmission.teacherFeedback && (
                        <div className="p-3 rounded-lg bg-surface-lowest border border-success/30 text-xs text-primary">
                          <strong className="block mb-0.5 text-success">
                            O&apos;qituvchi izohi:
                          </strong>
                          {existingSubmission.teacherFeedback}
                        </div>
                      )}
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

              {activeTab === "savol" && activeLesson && (
                <div className="space-y-5">
                  <form onSubmit={handleAskQuestion} className="space-y-3">
                    <label className="text-xs font-semibold text-primary block">
                      Ushbu dars bo&apos;yicha savolingiz bormi? O&apos;qituvchiga
                      yozing:
                    </label>
                    <textarea
                      rows={3}
                      required
                      minLength={3}
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="Savolingizni shu yerga yozing..."
                      className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                    />
                    {questionNotice && (
                      <p className="text-xs font-semibold text-secondary">
                        {questionNotice}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={savingQuestion}
                      className="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {savingQuestion ? "Yuborilmoqda..." : "Savol yuborish"}
                    </button>
                  </form>

                  <div className="space-y-3 pt-2 border-t border-outline-variant">
                    {activeLessonComments.length === 0 ? (
                      <p className="text-sm text-on-surface-variant">
                        Hali bu dars bo&apos;yicha savol berilmagan. Birinchi
                        bo&apos;lib savol yozishingiz mumkin!
                      </p>
                    ) : (
                      activeLessonComments.map((c) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <strong className="text-primary">
                              {c.student_name}
                            </strong>
                            <span className="text-on-surface-variant">
                              {new Date(c.created_at).toLocaleDateString("uz-UZ")}
                            </span>
                          </div>
                          <p className="text-sm text-on-surface whitespace-pre-line">
                            {c.question_text}
                          </p>
                          {c.teacher_reply && (
                            <div className="p-3 rounded-lg bg-secondary-container/70 border border-secondary/30 text-sm space-y-1">
                              <span className="text-xs font-bold text-secondary block">
                                ✓ {c.replied_by_name || "O'qituvchi"} javobi:
                              </span>
                              <p className="text-primary whitespace-pre-line">
                                {c.teacher_reply}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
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
                {completedIds.length}/{lessons.length}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {lessons.map((lesson) => {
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
                      <span className="text-[11px] font-semibold text-on-surface-variant">
                        {lesson.moduleNumber}-modul
                      </span>
                      <p className="text-xs sm:text-sm font-semibold leading-snug">
                        {lesson.title}
                      </p>
                    </div>
                    {isDone && (
                      <span className="text-[11px] font-bold text-success shrink-0">
                        ✓ Tugadi
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
