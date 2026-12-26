"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  fetchLiveCourses,
  mapStaticToLiveCourses,
  type LiveCourse,
} from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";
import {
  parseLessonMaterials,
  type LessonMaterial,
} from "@/lib/materials";
import MaterialUploader from "@/components/MaterialUploader";
import StaffLeaderboardManager from "@/components/StaffLeaderboardManager";

interface TeacherLessonRow {
  id: string;
  course_slug: string;
  module_number: number;
  title: string;
  video_url: string | null;
  pdf_url: string | null;
  materials?: LessonMaterial[] | null;
  description?: string | null;
  homework_prompt?: string | null;
  created_at: string;
}

interface HomeworkRow {
  id: string;
  student_name: string;
  course_slug: string;
  lesson_title: string;
  answer_text: string;
  score?: string | null;
  teacher_feedback?: string | null;
  status?: string | null;
  submitted_at: string;
}

interface LessonCommentRow {
  id: string;
  course_slug: string;
  lesson_key: string;
  lesson_title: string;
  student_name: string;
  question_text: string;
  teacher_reply: string | null;
  replied_by_name: string | null;
  replied_at: string | null;
  created_at: string;
}

export default function TeacherDashboardClient() {
  const [status, setStatus] = useState<
    "loading" | "unauth" | "forbidden" | "allowed"
  >("loading");
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("O'qituvchi");
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState("student");
  const [assignedSlugs, setAssignedSlugs] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<
    "darslar" | "vazifalar" | "izohlar" | "reyting"
  >("darslar");

  // Live courses list
  const [courses, setCourses] = useState<LiveCourse[]>(() =>
    mapStaticToLiveCourses()
  );

  // Add lesson form state
  const [courseSlug, setCourseSlug] = useState("matematika");
  const [moduleNumber, setModuleNumber] = useState(1);
  const [lessonTitle, setLessonTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [materials, setMaterials] = useState<LessonMaterial[]>([]);
  const [description, setDescription] = useState("");
  const [homeworkPrompt, setHomeworkPrompt] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const [lessons, setLessons] = useState<TeacherLessonRow[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkRow[]>([]);
  const [comments, setComments] = useState<LessonCommentRow[]>([]);

  // Per-homework grading drafts
  const [gradeScores, setGradeScores] = useState<Record<string, string>>({});
  const [gradeFeedbacks, setGradeFeedbacks] = useState<Record<string, string>>({});
  const [savingGradeId, setSavingGradeId] = useState<string | null>(null);

  // Per-comment reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingReplyId, setSavingReplyId] = useState<string | null>(null);

  const allowedCourses =
    assignedSlugs.length > 0 && userRole !== "admin"
      ? courses.filter((c) => assignedSlugs.includes(c.slug))
      : courses;

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setStatus("unauth");
      return;
    }

    async function checkAccess() {
      const { data } = await supabase!.auth.getUser();
      if (!data.user) {
        setStatus("unauth");
        return;
      }

      const email = (data.user.email ?? "").toLowerCase();
      setUserEmail(email);
      setUserId(data.user.id);
      const displayName =
        typeof data.user.user_metadata?.full_name === "string" &&
        data.user.user_metadata.full_name.trim()
          ? data.user.user_metadata.full_name.trim()
          : email || "O'qituvchi";
      setUserName(displayName);

      const { data: profileRow } = await supabase!
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      const role = profileRow?.role || "student";
      setUserRole(role);

      if (role !== "teacher" && role !== "admin") {
        setStatus("forbidden");
        return;
      }

      setStatus("allowed");

      // Load live courses
      const liveCourses = await fetchLiveCourses();
      if (liveCourses.length > 0) {
        setCourses(liveCourses);
        setCourseSlug((prev) =>
          liveCourses.some((c) => c.slug === prev) ? prev : liveCourses[0].slug
        );
      }

      // Check which courses are assigned to this teacher by email
      let mySlugs: string[] = [];
      if (email) {
        const { data: assignedRows } = await supabase!
          .from("course_teachers")
          .select("course_slug, teacher_name")
          .ilike("teacher_email", email);

        if (assignedRows && assignedRows.length > 0) {
          mySlugs = assignedRows.map((r) => r.course_slug);
          setAssignedSlugs(mySlugs);
          if (role !== "admin") {
            setCourseSlug(mySlugs[0]);
          }
          if (assignedRows[0].teacher_name) {
            setUserName(assignedRows[0].teacher_name);
          }
        }
      }

      const filterByAssigned = role !== "admin" && mySlugs.length > 0;

      // Load lessons
      let lessonQuery = supabase!
        .from("lessons")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (filterByAssigned) {
        lessonQuery = lessonQuery.in("course_slug", mySlugs);
      }
      const { data: lessonData } = await lessonQuery;
      if (lessonData) setLessons(lessonData as TeacherLessonRow[]);

      // Load homeworks
      let hwQuery = supabase!
        .from("homework_submissions")
        .select("*")
        .order("submitted_at", { ascending: false })
        .limit(50);
      if (filterByAssigned) {
        hwQuery = hwQuery.in("course_slug", mySlugs);
      }
      const { data: hwData } = await hwQuery;
      if (hwData) {
        const rows = hwData as HomeworkRow[];
        setHomeworks(rows);
        const scoresInit: Record<string, string> = {};
        const fbInit: Record<string, string> = {};
        for (const r of rows) {
          scoresInit[r.id] = r.score || "";
          fbInit[r.id] = r.teacher_feedback || "";
        }
        setGradeScores(scoresInit);
        setGradeFeedbacks(fbInit);
      }

      // Load lesson comments (Q&A)
      let commentQuery = supabase!
        .from("lesson_comments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (filterByAssigned) {
        commentQuery = commentQuery.in("course_slug", mySlugs);
      }
      const { data: commentData } = await commentQuery;
      if (commentData) {
        const rows = commentData as LessonCommentRow[];
        setComments(rows);
        const drafts: Record<string, string> = {};
        for (const c of rows) {
          drafts[c.id] = c.teacher_reply || "";
        }
        setReplyDrafts(drafts);
      }
    }

    checkAccess();
  }, []);

  function getCourseName(slug: string) {
    return courses.find((c) => c.slug === slug)?.name || slug;
  }

  async function handleAddLesson(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    setSavedNotice(null);
    setErrorNotice(null);

    const supabase = createClient();
    if (!supabase) return;

    setSaving(true);
    const { data, error } = await supabase
      .from("lessons")
      .insert({
        course_slug: courseSlug,
        module_number: moduleNumber,
        title: lessonTitle.trim(),
        video_url: videoUrl.trim() || null,
        pdf_url: materials[0]?.url || null,
        materials,
        description: description.trim() || null,
        homework_prompt: homeworkPrompt.trim() || null,
        created_by: userId,
      })
      .select("*")
      .single();
    setSaving(false);

    if (error) {
      setErrorNotice("Darsni saqlashda xatolik: " + error.message);
      return;
    }

    if (data) {
      setLessons((prev) => [data as TeacherLessonRow, ...prev]);
    }
    setLessonTitle("");
    setVideoUrl("");
    setMaterials([]);
    setDescription("");
    setHomeworkPrompt("");
    setSavedNotice(
      "Yangi dars va barcha fayllar saqlandi! Endi o'quvchilar uni Dars xonasida ko'ra oladi."
    );
  }

  async function handleDeleteLesson(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("lessons").delete().eq("id", id);
    if (error) {
      setErrorNotice("O'chirishda xatolik: " + error.message);
      return;
    }
    setLessons((prev) => prev.filter((l) => l.id !== id));
    setSavedNotice("Dars o'chirildi.");
  }

  async function handleGradeHomework(hw: HomeworkRow) {
    const supabase = createClient();
    if (!supabase) return;
    setSavingGradeId(hw.id);
    setErrorNotice(null);

    const scoreVal = (gradeScores[hw.id] || "").trim() || "Tekshirildi";
    const fbVal = (gradeFeedbacks[hw.id] || "").trim() || null;

    const { error } = await supabase
      .from("homework_submissions")
      .update({
        score: scoreVal,
        teacher_feedback: fbVal,
        status: "checked",
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", hw.id);

    setSavingGradeId(null);

    if (error) {
      setErrorNotice(
        "Vazifani tekshirishda xatolik (stage11_teachers_qa.sql ni Run qilganingizni tekshiring): " +
          error.message
      );
      return;
    }

    setHomeworks((prev) =>
      prev.map((item) =>
        item.id === hw.id
          ? {
              ...item,
              score: scoreVal,
              teacher_feedback: fbVal,
              status: "checked",
            }
          : item
      )
    );
    setSavedNotice(`✓ ${hw.student_name} ning uy vazifasi tekshirildi!`);
  }

  async function handleReplyComment(comment: LessonCommentRow) {
    const replyText = (replyDrafts[comment.id] || "").trim();
    if (!replyText) return;
    const supabase = createClient();
    if (!supabase) return;

    setSavingReplyId(comment.id);
    setErrorNotice(null);

    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from("lesson_comments")
      .update({
        teacher_reply: replyText,
        replied_by_name: userName,
        replied_at: nowIso,
      })
      .eq("id", comment.id);

    setSavingReplyId(null);

    if (error) {
      setErrorNotice("Javob yuborishda xatolik: " + error.message);
      return;
    }

    setComments((prev) =>
      prev.map((item) =>
        item.id === comment.id
          ? {
              ...item,
              teacher_reply: replyText,
              replied_by_name: userName,
              replied_at: nowIso,
            }
          : item
      )
    );
    setSavedNotice(`✓ ${comment.student_name} ning savoliga javob yuborildi!`);
  }

  if (status === "loading") {
    return (
      <main className="flex-1 flex items-center justify-center p-12 text-sm text-on-surface-variant">
        Ruxsat darajasi tekshirilmoqda...
      </main>
    );
  }

  if (status === "unauth") {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-primary">
            O&apos;qituvchi kabineti
          </h1>
          <p className="text-sm text-on-surface-variant">
            Ushbu bo&apos;limga kirish uchun avval tizimga kiring.
          </p>
          <Link
            href="/kirish"
            className="inline-flex px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold"
          >
            Kirish sahifasiga o&apos;tish
          </Link>
        </div>
      </main>
    );
  }

  if (status === "forbidden") {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-warning-container text-warning text-xs font-semibold">
            Rollar nazorati himoyasi faol
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Bu bo&apos;lim faqat O&apos;qituvchi va Adminlar uchun
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Sizning joriy rolingiz:{" "}
            <strong className="text-primary">{userRole}</strong> ({userEmail}).
            O&apos;qituvchi huquqini olish uchun administratoringizga murojaat
            qiling.
          </p>
          <Link
            href="/kabinet"
            className="inline-flex px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold"
          >
            O&apos;quvchi kabinetiga qaytish
          </Link>
        </div>
      </main>
    );
  }

  const pendingHwCount = homeworks.filter((h) => h.status !== "checked").length;
  const unansweredCount = comments.filter((c) => !c.teacher_reply).length;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      {/* Header Banner */}
      <section className="bg-primary text-on-primary rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-primary-container text-cyan-accent text-xs font-semibold">
            O&apos;QITUVCHI KABINETI • {userName}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
            Darslar, uy vazifalari va savol-javoblar
          </h1>
          <p className="text-sm text-on-primary-container mt-1">
            {assignedSlugs.length > 0 && userRole !== "admin"
              ? `Biriktirilgan fan(lar): ${assignedSlugs
                  .map(getCourseName)
                  .join(", ")}`
              : "Barcha fanlar bo'yicha darslarni, vazifalarni va izohlarni boshqarishingiz mumkin."}
          </p>
        </div>
        <Link
          href={`/darslar/${courseSlug}`}
          className="px-4 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold transition-colors self-start"
        >
          Dars xonasini ko&apos;rish →
        </Link>
      </section>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-success-container text-success text-sm font-semibold">
          {savedNotice}
        </div>
      )}
      {errorNotice && (
        <div className="p-3.5 rounded-xl bg-error-container text-error text-sm font-medium">
          {errorNotice}
        </div>
      )}

      {/* 3 TABS */}
      <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("darslar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "darslar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Darslarim ({lessons.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("vazifalar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === "vazifalar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          <span>Uy vazifalari ({homeworks.length})</span>
          {pendingHwCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-warning text-white text-xs font-bold">
              {pendingHwCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("izohlar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === "izohlar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          <span>Savol-javoblar ({comments.length})</span>
          {unansweredCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-xs font-bold">
              {unansweredCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("reyting")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "reyting"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Statistika va Top 100
        </button>
      </div>

      {/* TAB 1: LESSONS */}
      {activeTab === "darslar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Yangi video dars va material qo&apos;shish
            </h2>

            <form onSubmit={handleAddLesson} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-primary">
                    Fan
                  </label>
                  <select
                    value={courseSlug}
                    onChange={(e) => setCourseSlug(e.target.value)}
                    className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                  >
                    {allowedCourses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-primary">
                    Modul raqami
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={moduleNumber}
                    onChange={(e) =>
                      setModuleNumber(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-primary">
                  Dars sarlavhasi
                </label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Masalan: 1.1. Kvadrat tenglamalar tahlili"
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-primary">
                  Video havolasi (YouTube / youtu.be / Vimeo)
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                />
              </div>

              <MaterialUploader
                courseSlug={courseSlug}
                materials={materials}
                onChange={setMaterials}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-primary">
                  Dars tavsifi (ixtiyoriy)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Bu darsda o'quvchi nimalarni o'rganadi..."
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-primary">
                  Uy vazifasi topshirig&apos;i (ixtiyoriy)
                </label>
                <textarea
                  rows={2}
                  value={homeworkPrompt}
                  onChange={(e) => setHomeworkPrompt(e.target.value)}
                  placeholder="Masalan: Yuklangan fayldagi 1–10-misollarni ishlab javobini yozing..."
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-sm font-semibold transition-colors cursor-pointer"
              >
                {saving ? "Bazaga saqlanmoqda..." : "Darsni saytga qo'shish"}
              </button>
            </form>
          </section>

          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Yuklangan darslar ({lessons.length})
            </h2>

            {lessons.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                Hali dars qo&apos;shilmagan. Chap tomondan birinchi darsingizni
                qo&apos;shing!
              </p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[540px] overflow-y-auto">
                {lessons.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary">
                        {getCourseName(item.course_slug)} • {item.module_number}
                        -modul
                      </span>
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/darslar/${item.course_slug}?dars=db-${item.id}`}
                          className="text-xs font-semibold text-primary hover:text-secondary"
                        >
                          Ochish →
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(item.id)}
                          className="text-xs font-semibold text-error hover:underline cursor-pointer"
                        >
                          O&apos;chirish
                        </button>
                      </div>
                    </div>
                    <p className="font-display font-bold text-sm text-primary">
                      {item.title}
                    </p>
                    {parseLessonMaterials(item.materials, item.pdf_url).length >
                      0 && (
                      <p className="text-xs text-secondary font-medium">
                        📎{" "}
                        {
                          parseLessonMaterials(item.materials, item.pdf_url)
                            .length
                        }{" "}
                        ta fayl biriktirilgan
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: HOMEWORK GRADING */}
      {activeTab === "vazifalar" && (
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            O&apos;quvchilar topshirgan uy vazifalari ({homeworks.length})
          </h2>

          {homeworks.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              Hali uy vazifasi topshirilmagan. O&apos;quvchilar Dars xonasidan
              vazifa yuborganida shu yerda chiqadi.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {homeworks.map((hw) => {
                const isChecked = hw.status === "checked";
                return (
                  <div
                    key={hw.id}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <strong className="text-primary text-sm">
                        {hw.student_name}
                      </strong>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold ${
                          isChecked
                            ? "bg-success-container text-success"
                            : "bg-warning-container text-warning"
                        }`}
                      >
                        {isChecked
                          ? `✓ Tekshirildi (${hw.score || "Baho bor"})`
                          : "Tekshirilmagan"}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-secondary">
                      {getCourseName(hw.course_slug)} • {hw.lesson_title}
                    </p>

                    <div className="text-sm text-on-surface bg-surface-lowest p-3 rounded-lg border border-outline-variant whitespace-pre-line">
                      {hw.answer_text}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <input
                        type="text"
                        value={gradeScores[hw.id] ?? ""}
                        onChange={(e) =>
                          setGradeScores((prev) => ({
                            ...prev,
                            [hw.id]: e.target.value,
                          }))
                        }
                        placeholder="Baho (masalan: 5 / 5)"
                        className="px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-xs"
                      />
                      <input
                        type="text"
                        value={gradeFeedbacks[hw.id] ?? ""}
                        onChange={(e) =>
                          setGradeFeedbacks((prev) => ({
                            ...prev,
                            [hw.id]: e.target.value,
                          }))
                        }
                        placeholder="O'qituvchi izohi (masalan: Barakalla!)"
                        className="sm:col-span-2 px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-xs"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingGradeId === hw.id}
                      onClick={() => handleGradeHomework(hw)}
                      className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-xs font-semibold cursor-pointer self-start transition-colors"
                    >
                      {savingGradeId === hw.id
                        ? "Saqlanmoqda..."
                        : isChecked
                        ? "Baho va izohni yangilash"
                        : "✓ Tekshirildi deb saqlash"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: LESSON COMMENTS / Q&A */}
      {activeTab === "izohlar" && (
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            Dars izohlarida berilgan savollar ({comments.length})
          </h2>

          {comments.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              Hali savol yozilmagan. O&apos;quvchilar Dars xonasidagi{" "}
              <strong>Savol-javob</strong> bo&apos;limida savol berganida shu
              yerda chiqadi.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <strong className="text-primary text-sm">
                        {c.student_name}
                      </strong>
                      <span className="text-secondary font-semibold">
                        {getCourseName(c.course_slug)} • {c.lesson_title}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        c.teacher_reply
                          ? "bg-success-container text-success"
                          : "bg-warning-container text-warning"
                      }`}
                    >
                      {c.teacher_reply ? "✓ Javob berilgan" : "Javob kutmoqda"}
                    </span>
                  </div>

                  <p className="text-sm text-on-surface bg-surface-lowest p-3 rounded-lg border border-outline-variant whitespace-pre-line">
                    {c.question_text}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={replyDrafts[c.id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [c.id]: e.target.value,
                        }))
                      }
                      placeholder="O'quvchining savoliga javobingizni yozing..."
                      className="flex-1 px-3.5 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-sm"
                    />
                    <button
                      type="button"
                      disabled={savingReplyId === c.id}
                      onClick={() => handleReplyComment(c)}
                      className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                    >
                      {savingReplyId === c.id
                        ? "Yuborilmoqda..."
                        : c.teacher_reply
                        ? "Javobni yangilash"
                        : "Javob yuborish"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: SUBJECT-SCOPED ANALYTICS & TOP 100 POINTS */}
      {activeTab === "reyting" && (
        <StaffLeaderboardManager
          mode={userRole === "admin" ? "admin" : "teacher"}
          courses={allowedCourses}
          userId={userId}
        />
      )}
    </main>
  );
}
