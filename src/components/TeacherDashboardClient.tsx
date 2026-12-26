"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { COURSES } from "@/data/courses";
import { createClient } from "@/lib/supabase/client";
import {
  parseLessonMaterials,
  type LessonMaterial,
} from "@/lib/materials";
import MaterialUploader from "@/components/MaterialUploader";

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
  submitted_at: string;
}

export default function TeacherDashboardClient() {
  const [status, setStatus] = useState<
    "loading" | "unauth" | "forbidden" | "allowed"
  >("loading");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState("student");

  const [courseSlug, setCourseSlug] = useState(COURSES[0].slug);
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

      setUserEmail(data.user.email ?? "");
      setUserId(data.user.id);

      const { data: profileRow } = await supabase!
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      const role = profileRow?.role || "student";
      setUserRole(role);

      if (role === "teacher" || role === "admin") {
        setStatus("allowed");

        const { data: lessonData } = await supabase!
          .from("lessons")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30);
        if (lessonData) setLessons(lessonData as TeacherLessonRow[]);

        const { data: hwData } = await supabase!
          .from("homework_submissions")
          .select(
            "id, student_name, course_slug, lesson_title, answer_text, submitted_at"
          )
          .order("submitted_at", { ascending: false })
          .limit(20);
        if (hwData) setHomeworks(hwData);
      } else {
        setStatus("forbidden");
      }
    }

    checkAccess();
  }, []);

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
      setErrorNotice(
        "Darsni saqlashda xatolik: " + error.message
      );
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
      "Yangi dars va barcha fayllar saqlandi! Endi o'quvchilar uni Dars xonasida ko'rib, fayllarni yuklab ola oladi."
    );
  }

  function getCourseName(slug: string) {
    return COURSES.find((c) => c.slug === slug)?.name || slug;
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
            Rollar nazorati (RBAC) himoyasi faol
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Bu bo&apos;lim faqat O&apos;qituvchi va Adminlar uchun
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Sizning joriy rolingiz:{" "}
            <strong className="text-primary">{userRole}</strong> ({userEmail}).
            O&apos;zingizni admin yoki o&apos;qituvchi qilish uchun{" "}
            <Link href="/admin" className="text-secondary underline">
              /admin
            </Link>{" "}
            sahifasidagi 1 qatorli SQL buyrug&apos;ini Supabase SQL Editor da
            bajaring.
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

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      <section className="bg-primary text-on-primary rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-primary-container text-cyan-accent text-xs font-semibold">
            Rol: {userRole.toUpperCase()} • Supabase bilan ulangan
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
            O&apos;qituvchi kabineti
          </h1>
          <p className="text-sm text-on-primary-container mt-1">
            Qo&apos;shgan video darslaringiz darhol barcha o&apos;quvchilarning
            Dars xonasida chiqadi.
          </p>
        </div>
        <Link
          href={`/darslar/${courseSlug}`}
          className="px-4 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold transition-colors self-start"
        >
          Dars xonasini ko&apos;rish →
        </Link>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Add Lesson Form */}
        <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            Yangi video dars qo&apos;shish (YouTube / Vimeo)
          </h2>

          {savedNotice && (
            <div className="p-3.5 rounded-xl bg-success-container text-success text-sm font-medium">
              ✓ {savedNotice}
            </div>
          )}

          {errorNotice && (
            <div className="p-3.5 rounded-xl bg-error-container text-error text-sm font-medium">
              {errorNotice}
            </div>
          )}

          <form onSubmit={handleAddLesson} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-primary">Fan</label>
                <select
                  value={courseSlug}
                  onChange={(e) => setCourseSlug(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
                >
                  {COURSES.map((c) => (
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
                placeholder="Masalan: 1.3. Kvadrat tenglamalar tahlili"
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
                placeholder="Masalan: Yuklangan Word fayldagi 1–10-misollarni ishlab javobini yozing..."
                className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-on-surface"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 text-sm font-semibold transition-colors cursor-pointer"
            >
              {saving ? "Bazaga saqlanmoqda..." : "Darsni bazaga qo'shish"}
            </button>
          </form>
        </section>

        {/* Added Lessons List */}
        <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            Bazadagi video darslar ({lessons.length})
          </h2>

          {lessons.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              Hali Supabase bazasiga yangi video dars qo&apos;shilmagan. Chap
              tomondan birinchi YouTube darsingizni qo&apos;shib sinab ko&apos;ring!
            </p>
          ) : (
            <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto">
              {lessons.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-secondary">
                      {getCourseName(item.course_slug)} • {item.module_number}
                      -modul
                    </span>
                    <Link
                      href={`/darslar/${item.course_slug}`}
                      className="text-xs font-semibold text-primary hover:text-secondary"
                    >
                      Ochish →
                    </Link>
                  </div>
                  <p className="font-display font-bold text-sm text-primary">
                    {item.title}
                  </p>
                  {parseLessonMaterials(item.materials, item.pdf_url).length >
                    0 && (
                    <p className="text-xs text-secondary font-medium">
                      📎{" "}
                      {parseLessonMaterials(item.materials, item.pdf_url).length}{" "}
                      ta fayl biriktirilgan
                    </p>
                  )}
                  {item.video_url && (
                    <p className="text-xs text-on-surface-variant truncate">
                      Video: {item.video_url}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Student Homework Submissions */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold text-primary">
          O&apos;quvchilar topshirgan uy vazifalari ({homeworks.length})
        </h2>
        {homeworks.length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            Hali uy vazifasi topshirilmagan. O&apos;quvchilar Dars xonasidan
            vazifa topshirganida shu yerda ko&apos;rinadi.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {homeworks.map((hw) => (
              <div
                key={hw.id}
                className="p-4 rounded-xl bg-surface-low border border-outline-variant space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <strong className="text-primary">{hw.student_name}</strong>
                  <span className="text-secondary font-semibold">
                    {getCourseName(hw.course_slug)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-on-surface-variant">
                  {hw.lesson_title}
                </p>
                <p className="text-sm text-on-surface bg-surface-lowest p-3 rounded-lg border border-outline-variant">
                  {hw.answer_text}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
