"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchLiveCourses,
  mapStaticToLiveCourses,
  type LiveCourse,
} from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";

export interface LeaderboardEntry {
  user_id: string;
  student_name: string;
  lessons_done: number;
  homeworks_done: number;
  exam_points: number;
  teacher_points: number;
  teacher_reason: string | null;
  total_points: number;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "O'";
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function LeaderboardClient() {
  const [courses, setCourses] = useState<LiveCourse[]>(() =>
    mapStaticToLiveCourses()
  );
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveCourses().then((live) => {
      if (live.length > 0) setCourses(live);
    });

    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id ?? null);
    });
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadLeaderboard() {
      setLoading(true);
      const { data, error } = await supabase!.rpc("get_course_leaderboard", {
        p_course_slug: selectedSlug === "all" ? null : selectedSlug,
      });

      if (!cancelled) {
        if (!error && Array.isArray(data)) {
          setEntries(
            data.map((r) => ({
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
        } else {
          setEntries([]);
        }
        setLoading(false);
      }
    }

    loadLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const selectedCourseName =
    selectedSlug === "all"
      ? "Umumiy akademiya reytingi"
      : courses.find((c) => c.slug === selectedSlug)?.name || selectedSlug;

  const topThree = entries.slice(0, 3);
  const myRankIndex = currentUserId
    ? entries.findIndex((e) => e.user_id === currentUserId)
    : -1;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* HERO HEADER */}
      <section className="bg-primary text-on-primary rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-primary-container">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-container text-cyan-accent text-xs font-semibold">
            🏆 IMRON YUKSALISH • TOP 100 AKADEMIYA REYTINGI
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight">
            Eng faol o&apos;quvchilar — Top 100
          </h1>
          <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
            Har bir tugatilgan video dars (+10 ball), topshirilgan uy vazifasi
            (+20/+30 ball), imtihon natijalari va ustoz baholari avtomatik
            hisoblanib, real vaqtda Top 100 jadvali shakllanadi.
          </p>
        </div>

        <div className="bg-primary-container/70 border border-outline-variant/20 rounded-xl p-4 sm:p-5 min-w-[230px] space-y-2">
          <p className="text-xs font-semibold text-on-primary-container">
            Ballar qanday yig&apos;iladi?
          </p>
          <ul className="text-xs text-on-primary space-y-1.5">
            <li>• Tugatilgan dars: +10 ball</li>
            <li>• Uy vazifasi: +20 ball (tekshirilsa +30)</li>
            <li>• Imtihon natijasi: haqiqiy ball</li>
            <li>• Fan ustozi bonusi: ustoz bahosi</li>
          </ul>
        </div>
      </section>

      {/* SUBJECT SELECTOR PILLS */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-primary">
            Yo&apos;nalish / fan bo&apos;yicha tanlang
          </h2>
          {myRankIndex >= 0 && (
            <span className="px-3 py-1 rounded-full bg-success-container text-success text-xs font-bold">
              Sizning o&apos;rningiz: #{myRankIndex + 1} (
              {entries[myRankIndex].total_points} ball)
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={
              selectedSlug === "all"
                ? "px-4 py-2 rounded-xl bg-primary text-on-primary text-sm font-semibold cursor-pointer transition-colors"
                : "px-4 py-2 rounded-xl bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer transition-colors"
            }
          >
            Barcha yo&apos;nalishlar
          </button>

          {courses.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setSelectedSlug(c.slug)}
              className={
                selectedSlug === c.slug
                  ? "px-4 py-2 rounded-xl bg-secondary text-on-secondary text-sm font-semibold cursor-pointer transition-colors"
                  : "px-4 py-2 rounded-xl bg-surface-low text-on-surface-variant hover:text-primary text-sm font-semibold cursor-pointer transition-colors"
              }
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {/* TOP 3 PODIUM */}
      {!loading && topThree.length > 0 && (
        <section
          aria-label="Top 3 yetakchilar"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {topThree.map((item, idx) => {
            const rank = idx + 1;
            const medal = rank === 1 ? "🥇 1-o'rin" : rank === 2 ? "🥈 2-o'rin" : "🥉 3-o'rin";
            const isFirst = rank === 1;

            return (
              <article
                key={item.user_id}
                className={
                  isFirst
                    ? "bg-primary text-on-primary rounded-2xl p-6 border-2 border-secondary flex flex-col gap-4"
                    : "bg-surface-lowest text-on-surface rounded-2xl p-6 border border-outline-variant flex flex-col gap-4"
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      isFirst
                        ? "px-3 py-1 rounded-full bg-secondary text-on-secondary text-xs font-bold"
                        : "px-3 py-1 rounded-full bg-warning-container text-warning text-xs font-bold"
                    }
                  >
                    {medal}
                  </span>
                  <span
                    className={
                      isFirst
                        ? "font-mono text-xl font-bold text-cyan-accent tabular-nums"
                        : "font-mono text-xl font-bold text-secondary tabular-nums"
                    }
                  >
                    {item.total_points} ball
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={
                      isFirst
                        ? "w-12 h-12 rounded-full bg-primary-container text-cyan-accent flex items-center justify-center font-display font-bold text-base shrink-0"
                        : "w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-display font-bold text-base shrink-0"
                    }
                  >
                    {getInitials(item.student_name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-lg truncate">
                      {item.student_name}
                    </h3>
                    <p
                      className={
                        isFirst
                          ? "text-xs text-on-primary-container"
                          : "text-xs text-on-surface-variant"
                      }
                    >
                      {selectedCourseName}
                    </p>
                  </div>
                </div>

                <div
                  className={
                    isFirst
                      ? "grid grid-cols-3 gap-2 pt-3 border-t border-primary-container text-center text-xs"
                      : "grid grid-cols-3 gap-2 pt-3 border-t border-outline-variant text-center text-xs"
                  }
                >
                  <div>
                    <p className="font-mono font-bold text-sm tabular-nums">
                      {item.lessons_done}
                    </p>
                    <p
                      className={
                        isFirst
                          ? "text-on-primary-container"
                          : "text-on-surface-variant"
                      }
                    >
                      Dars
                    </p>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-sm tabular-nums">
                      {item.homeworks_done}
                    </p>
                    <p
                      className={
                        isFirst
                          ? "text-on-primary-container"
                          : "text-on-surface-variant"
                      }
                    >
                      Vazifa
                    </p>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-sm tabular-nums">
                      {item.teacher_points >= 0
                        ? `+${item.teacher_points}`
                        : item.teacher_points}
                    </p>
                    <p
                      className={
                        isFirst
                          ? "text-on-primary-container"
                          : "text-on-surface-variant"
                      }
                    >
                      Ustoz bali
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* TOP 100 TABLE */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-primary">
              {selectedCourseName} — Top 100 jadvali
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              O&apos;quvchilarning shaxsiy ma&apos;lumotlari himoyalangan. Faqat
              ism va o&apos;zlashtirish ko&apos;rsatkichlari aks etadi.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
            {entries.length} / 100 o&apos;rin
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-on-surface-variant">
            Top 100 reytingi yuklanmoqda...
          </div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="font-display font-bold text-base text-primary">
              Bu yo&apos;nalishda hali faol o&apos;quvchilar reytingi shakllanmagan
            </p>
            <p className="text-sm text-on-surface-variant">
              Birinchi bo&apos;lib dars tugating, uy vazifasi topshiring yoki
              imtihon yeching va 1-o&apos;rinni egallang!
            </p>
            <Link
              href={
                selectedSlug === "all" ? "/fanlar" : `/darslar/${selectedSlug}`
              }
              className="inline-flex px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold transition-colors"
            >
              Darslarni boshlash →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
                  <th className="py-3.5 px-4">O&apos;rin</th>
                  <th className="py-3.5 px-4">O&apos;quvchi</th>
                  <th className="py-3.5 px-4 text-center">Darslar</th>
                  <th className="py-3.5 px-4 text-center">Vazifalar</th>
                  <th className="py-3.5 px-4 text-center">Imtihon</th>
                  <th className="py-3.5 px-4 text-center">Ustoz bali</th>
                  <th className="py-3.5 px-4 text-right">Jami ball</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {entries.map((row, idx) => {
                  const rank = idx + 1;
                  const isMe = currentUserId === row.user_id;

                  return (
                    <tr
                      key={row.user_id}
                      className={
                        isMe
                          ? "bg-secondary-container/50 font-semibold"
                          : "hover:bg-surface-low/60 transition-colors"
                      }
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-primary tabular-nums whitespace-nowrap">
                        {rank === 1
                          ? "🥇 #1"
                          : rank === 2
                          ? "🥈 #2"
                          : rank === 3
                          ? "🥉 #3"
                          : `#${rank}`}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
                            {getInitials(row.student_name)}
                          </span>
                          <div>
                            <span className="text-primary font-semibold">
                              {row.student_name}
                            </span>
                            {isMe && (
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold">
                                Siz
                              </span>
                            )}
                            {row.teacher_reason && (
                              <p className="text-[11px] text-on-surface-variant">
                                Ustoz izohi: {row.teacher_reason}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-on-surface">
                        {row.lessons_done}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-on-surface">
                        {row.homeworks_done}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-on-surface">
                        {row.exam_points}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                        <span
                          className={
                            row.teacher_points > 0
                              ? "text-success font-bold"
                              : row.teacher_points < 0
                              ? "text-error font-bold"
                              : "text-on-surface-variant"
                          }
                        >
                          {row.teacher_points > 0
                            ? `+${row.teacher_points}`
                            : row.teacher_points}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-secondary tabular-nums">
                        {row.total_points} ball
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
