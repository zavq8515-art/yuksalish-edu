"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { LiveCourse } from "@/lib/courses";
import type { LeaderboardEntry } from "@/components/LeaderboardClient";
import { createClient } from "@/lib/supabase/client";

interface StudentOption {
  user_id: string;
  student_name: string;
  role?: string;
}

interface CourseStatRow {
  course_slug: string;
  enrolled_count: number;
  active_count: number;
  homeworks_count: number;
}

interface AdminOverviewData {
  total_users: number;
  total_teachers: number;
  total_enrollments: number;
  total_lessons_done: number;
  total_homeworks: number;
  by_course: CourseStatRow[];
  all_students: StudentOption[];
}

interface TeacherCourseOverviewData {
  enrolled_count: number;
  active_students_count: number;
  lessons_completed_count: number;
  homeworks_count: number;
  students: StudentOption[];
}

export default function StaffLeaderboardManager({
  mode,
  courses,
  userId,
}: {
  mode: "admin" | "teacher";
  courses: LiveCourse[];
  userId: string;
}) {
  const [selectedSlug, setSelectedSlug] = useState(
    courses[0]?.slug || "matematika"
  );
  const [adminOverview, setAdminOverview] = useState<AdminOverviewData | null>(
    null
  );
  const [teacherOverview, setTeacherOverview] =
    useState<TeacherCourseOverviewData | null>(null);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Manual points form
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [pointsInput, setPointsInput] = useState("20");
  const [reasonInput, setReasonInput] = useState("");
  const [savingPoints, setSavingPoints] = useState(false);

  useEffect(() => {
    if (
      courses.length > 0 &&
      !courses.some((c) => c.slug === selectedSlug)
    ) {
      setSelectedSlug(courses[0].slug);
    }
  }, [courses, selectedSlug]);

  async function refreshData(slug: string) {
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    setErrorMsg(null);

    if (mode === "admin") {
      const { data: adminData, error: adminErr } = await supabase.rpc(
        "get_admin_platform_overview"
      );
      if (!adminErr && adminData && !adminData.error) {
        setAdminOverview(adminData as AdminOverviewData);
      }
    } else {
      const { data: tData, error: tErr } = await supabase.rpc(
        "get_course_staff_overview",
        { p_course_slug: slug }
      );
      if (!tErr && tData && !tData.error) {
        setTeacherOverview(tData as TeacherCourseOverviewData);
      } else {
        setTeacherOverview(null);
      }
    }

    const { data: lbData, error: lbErr } = await supabase.rpc(
      "get_course_leaderboard",
      { p_course_slug: slug }
    );

    if (lbErr) {
      setErrorMsg(
        "Reyting yuklanmadi (Supabase SQL Editor da stage13_analytics_leaderboard.sql ni Run qilganingizni tekshiring): " +
          lbErr.message
      );
      setEntries([]);
    } else if (Array.isArray(lbData)) {
      setEntries(
        lbData.map((r) => ({
          user_id: String(r.user_id),
          student_name: String(r.student_name || "Faol o'quvchi"),
          lessons_done: Number(r.lessons_done || 0),
          homeworks_done: Number(r.homeworks_done || 0),
          exam_points: Number(r.exam_points || 0),
          teacher_points: Number(r.teacher_points || 0),
          teacher_reason: r.teacher_reason ? String(r.teacher_reason) : null,
          total_points: Number(r.total_points || 0),
        }))
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    refreshData(selectedSlug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlug, mode]);

  const studentOptions: StudentOption[] =
    mode === "admin"
      ? adminOverview?.all_students || []
      : teacherOverview?.students || [];

  function getCourseName(slug: string) {
    return courses.find((c) => c.slug === slug)?.name || slug;
  }

  async function handleSavePoints(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedStudentId) {
      setErrorMsg("Iltimos, avval o'quvchini tanlang.");
      return;
    }

    const numericPoints = Number(pointsInput);
    if (Number.isNaN(numericPoints)) {
      setErrorMsg("Ball faqat raqam bo'lishi kerak.");
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setSavingPoints(true);
    setNotice(null);
    setErrorMsg(null);

    const { error } = await supabase.from("leaderboard_adjustments").upsert(
      {
        course_slug: selectedSlug,
        user_id: selectedStudentId,
        points: Math.round(numericPoints),
        reason: reasonInput.trim() || null,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "course_slug,user_id" }
    );

    setSavingPoints(false);

    if (error) {
      setErrorMsg(
        "Ballni saqlashda xatolik (faqat shu fan o'qituvchisi yoki admin o'zgartira oladi): " +
          error.message
      );
      return;
    }

    setNotice("✓ O'quvchi bali saqlandi va Top 100 reytingi yangilandi!");
    setReasonInput("");
    await refreshData(selectedSlug);
  }

  async function handleDeletePoints(targetUserId: string, studentName: string) {
    const supabase = createClient();
    if (!supabase) return;
    setNotice(null);
    setErrorMsg(null);

    const { error } = await supabase
      .from("leaderboard_adjustments")
      .delete()
      .eq("course_slug", selectedSlug)
      .eq("user_id", targetUserId);

    if (error) {
      setErrorMsg("Ballni o'chirishda xatolik: " + error.message);
      return;
    }

    setNotice(`✓ ${studentName} ning ustoz bali o'chirildi.`);
    await refreshData(selectedSlug);
  }

  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <div className="p-3.5 rounded-xl bg-success-container text-success text-sm font-semibold">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-error-container text-error text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* ADMIN 100% PLATFORM ANALYTICS */}
      {mode === "admin" && adminOverview && (
        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
              <p className="text-xs font-semibold text-on-surface-variant">
                Jami foydalanuvchilar
              </p>
              <p className="font-mono text-2xl font-bold text-primary mt-1 tabular-nums">
                {adminOverview.total_users}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
              <p className="text-xs font-semibold text-on-surface-variant">
                O&apos;qituvchilar
              </p>
              <p className="font-mono text-2xl font-bold text-secondary mt-1 tabular-nums">
                {adminOverview.total_teachers}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
              <p className="text-xs font-semibold text-on-surface-variant">
                Kursga yozilganlar
              </p>
              <p className="font-mono text-2xl font-bold text-success mt-1 tabular-nums">
                {adminOverview.total_enrollments}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
              <p className="text-xs font-semibold text-on-surface-variant">
                Tugatilgan darslar
              </p>
              <p className="font-mono text-2xl font-bold text-primary mt-1 tabular-nums">
                {adminOverview.total_lessons_done}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
              <p className="text-xs font-semibold text-on-surface-variant">
                Topshirilgan vazifalar
              </p>
              <p className="font-mono text-2xl font-bold text-primary mt-1 tabular-nums">
                {adminOverview.total_homeworks}
              </p>
            </div>
          </div>

          {adminOverview.by_course && adminOverview.by_course.length > 0 && (
            <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-primary">
                Har bir fan / kurs bo&apos;yicha o&apos;quvchilar soni (100%
                nazorat)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {adminOverview.by_course.map((row) => (
                  <div
                    key={row.course_slug}
                    className="p-3.5 rounded-xl bg-surface-low border border-outline-variant flex items-center justify-between gap-2"
                  >
                    <span className="font-display font-bold text-sm text-primary">
                      {getCourseName(row.course_slug)}
                    </span>
                    <div className="text-right text-xs text-on-surface-variant tabular-nums">
                      <span className="font-bold text-secondary">
                        {row.active_count} faol
                      </span>{" "}
                      • {row.enrolled_count} yozilgan
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TEACHER SUBJECT-SCOPED ANALYTICS */}
      {mode === "teacher" && teacherOverview && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
            <p className="text-xs font-semibold text-on-surface-variant">
              Kursga yozilganlar
            </p>
            <p className="font-mono text-2xl font-bold text-primary mt-1 tabular-nums">
              {teacherOverview.enrolled_count}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
            <p className="text-xs font-semibold text-on-surface-variant">
              Faol o&apos;quvchilar
            </p>
            <p className="font-mono text-2xl font-bold text-secondary mt-1 tabular-nums">
              {teacherOverview.active_students_count}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
            <p className="text-xs font-semibold text-on-surface-variant">
              Tugatilgan darslar
            </p>
            <p className="font-mono text-2xl font-bold text-success mt-1 tabular-nums">
              {teacherOverview.lessons_completed_count}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-surface-lowest border border-outline-variant">
            <p className="text-xs font-semibold text-on-surface-variant">
              Topshirilgan vazifalar
            </p>
            <p className="font-mono text-2xl font-bold text-primary mt-1 tabular-nums">
              {teacherOverview.homeworks_count}
            </p>
          </div>
        </section>
      )}

      {/* COURSE SELECTOR + MANUAL POINTS FORM + TOP 100 TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-primary">
              Reyting ballini qo&apos;shish / tahrirlash
            </h2>
            <Link
              href="/reyting"
              className="text-xs font-semibold text-secondary hover:underline"
            >
              Top 100 sahifasi ↗
            </Link>
          </div>

          <form onSubmit={handleSavePoints} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-primary">
                Fan / yo&apos;nalish
              </label>
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
              >
                {courses.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-primary">
                O&apos;quvchini tanlang
              </label>
              <select
                required
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
              >
                <option value="">-- O&apos;quvchini tanlang --</option>
                {studentOptions.map((st) => (
                  <option key={st.user_id} value={st.user_id}>
                    {st.student_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-primary">
                Ustoz bali (masalan: 50 yoki -10)
              </label>
              <input
                type="number"
                required
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-primary">
                Izoh / sabab (ixtiyoriy)
              </label>
              <input
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder="Masalan: Faol ishtirok va a'lo vazifa uchun"
                className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingPoints}
              className="py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-sm font-semibold cursor-pointer transition-colors"
            >
              {savingPoints ? "Saqlanmoqda..." : "Ballni saqlash"}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-primary">
              {getCourseName(selectedSlug)} — Top 100 ({entries.length})
            </h2>
          </div>

          {loading ? (
            <p className="text-sm text-on-surface-variant">Yuklanmoqda...</p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              Hali bu fanda faol o&apos;quvchilar reytingi yo&apos;q. Chap
              tomondan istalgan o&apos;quvchiga ball qo&apos;shishingiz mumkin.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[500px] overflow-y-auto">
              {entries.map((row, idx) => (
                <div
                  key={row.user_id}
                  className="p-3.5 rounded-xl bg-surface-low border border-outline-variant flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-secondary">
                        #{idx + 1}
                      </span>
                      <p className="font-display font-bold text-sm text-primary truncate">
                        {row.student_name}
                      </p>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                      Dars: {row.lessons_done} • Vazifa: {row.homeworks_done} •
                      Ustoz bali:{" "}
                      <strong className="text-primary">
                        {row.teacher_points >= 0
                          ? `+${row.teacher_points}`
                          : row.teacher_points}
                      </strong>{" "}
                      • Jami:{" "}
                      <strong className="text-secondary">
                        {row.total_points} ball
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(row.user_id);
                        setPointsInput(String(row.teacher_points));
                        setReasonInput(row.teacher_reason || "");
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-surface-lowest border border-outline-variant text-xs font-semibold text-primary hover:text-secondary cursor-pointer"
                    >
                      Tahrirlash
                    </button>
                    {row.teacher_points !== 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleDeletePoints(row.user_id, row.student_name)
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-error-container text-error text-xs font-semibold hover:bg-error hover:text-white cursor-pointer transition-colors"
                      >
                        Ballni o&apos;chirish
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
