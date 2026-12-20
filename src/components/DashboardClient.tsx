"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { COURSES } from "@/data/courses";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  fullName: string;
  email: string;
  targetGroup: string;
  role: string;
}

const roleLabels: Record<string, string> = {
  student: "O'quvchi",
  teacher: "O'qituvchi",
  admin: "Administrator",
};

const demoHomeworks = [
  {
    id: "hw-1",
    subject: "Matematika",
    slug: "matematika",
    title: "1-modul: Kasrlar va foizlar bo'yicha 10 ta masala",
    status: "Kutilmoqda",
  },
  {
    id: "hw-2",
    subject: "Ingliz tili",
    slug: "ingliz-tili",
    title: "1-modul: English Tenses amaliy mashqlari",
    status: "Kutilmoqda",
  },
];

export default function DashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [completedMap, setCompletedMap] = useState<Record<string, string[]>>(
    {}
  );

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    async function loadUser() {
      const { data } = await supabase!.auth.getUser();
      if (!data.user) {
        router.replace("/kirish");
        return;
      }

      const { data: profileRow } = await supabase!
        .from("profiles")
        .select("full_name, role, target_group")
        .eq("id", data.user.id)
        .maybeSingle();

      const metaName =
        typeof data.user.user_metadata?.full_name === "string"
          ? data.user.user_metadata.full_name
          : "";
      const metaGroup =
        typeof data.user.user_metadata?.target_group === "string"
          ? data.user.user_metadata.target_group
          : "Abituriyent";

      setProfile({
        fullName:
          profileRow?.full_name ||
          metaName ||
          data.user.email?.split("@")[0] ||
          "Foydalanuvchi",
        email: data.user.email ?? "",
        targetGroup: profileRow?.target_group || metaGroup,
        role: profileRow?.role || "student",
      });

      // Local browser progress sync for lessons completed in Stage 5
      try {
        const saved = localStorage.getItem("ostonovalar_completed_lessons");
        if (saved) {
          setCompletedMap(JSON.parse(saved));
        }
      } catch {
        // ignore storage errors
      }

      setLoading(false);
    }

    loadUser();
  }, [router]);

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center p-12">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-on-surface-variant">
            Shaxsiy kabinet yuklanmoqda...
          </p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-primary">
            Avval tizimga kiring
          </h1>
          <p className="text-sm text-on-surface-variant">
            Shaxsiy kabinet, video darslar va uy vazifalarini ko&apos;rish
            uchun hisobingizga kirishingiz kerak.
          </p>
          <Link
            href="/kirish"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-sm font-semibold transition-colors"
          >
            Kirish sahifasiga o&apos;tish
          </Link>
        </div>
      </main>
    );
  }

  const totalCompletedLessons = Object.values(completedMap).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 gap-6">
      {/* LEFT SIDEBAR (Deep Navy — matching Stitch ShaxsiyKabinet) */}
      <aside className="w-full lg:w-68 bg-primary text-on-primary rounded-2xl p-5 flex flex-col justify-between gap-6 shrink-0 self-start">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 pb-4 border-b border-primary-container">
            <div className="w-11 h-11 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-display font-bold text-base shrink-0">
              {initials || "IY"}
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-on-primary truncate">
                {profile.fullName}
              </p>
              <p className="text-xs text-on-primary-container truncate">
                {profile.targetGroup} • {roleLabels[profile.role] || "O'quvchi"}
              </p>
            </div>
          </div>

          <nav aria-label="Kabinet menyusi" className="flex flex-col gap-1.5">
            <Link
              href="/kabinet"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-secondary text-on-secondary text-sm font-semibold"
            >
              <span>Umumiy ko&apos;rinish</span>
            </Link>
            <Link
              href="/fanlar"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Mening fanlarim (6)</span>
            </Link>
            <Link
              href="/darslar/matematika"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Video darslar va PDF</span>
            </Link>
            <Link
              href="/imtihonlar"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Imtihon simulyatori</span>
            </Link>
            <Link
              href="/sertifikat"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Sertifikatlarim</span>
            </Link>
            <Link
              href="/ai-yordamchi"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>AI Repetitor</span>
            </Link>
            <Link
              href="/tolov"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Kurs sotib olish</span>
            </Link>
            {(profile.role === "teacher" || profile.role === "admin") && (
              <Link
                href="/oqituvchi"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
              >
                <span>O&apos;qituvchi paneli</span>
              </Link>
            )}
            {profile.role === "admin" && (
              <Link
                href="/admin"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-success text-white hover:opacity-90 text-sm font-semibold transition-colors"
              >
                <span>Admin paneli</span>
              </Link>
            )}
            <a
              href="#uy-vazifalari"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-on-primary-container hover:bg-primary-container hover:text-on-primary text-sm font-semibold transition-colors"
            >
              <span>Uy vazifalari</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-accent text-primary text-xs font-bold tabular-nums">
                {demoHomeworks.length}
              </span>
            </a>
          </nav>
        </div>

        <div className="pt-4 border-t border-primary-container text-xs text-on-primary-container">
          <p className="truncate">{profile.email}</p>
          <p className="mt-1 text-on-primary-container/70">
            imron-yuksalish.uz • 5-bosqich
          </p>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 min-w-0 flex flex-col gap-6">
        {/* Welcome Banner */}
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-primary">
              Xush kelibsiz, {profile.fullName.split(" ")[0]}!
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Bugungi maqsad: kamida 1 ta video dars ko&apos;ring, PDF
              konspektni yuklab oling va uy vazifasini bajaring.
            </p>
          </div>
          <Link
            href="/darslar/matematika"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors text-sm font-semibold shrink-0"
          >
            <span>Darsni boshlash</span>
          </Link>
        </section>

        {/* 4 KPI METRIC CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <article className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">
              Mavjud fanlar
            </span>
            <p className="font-mono text-2xl font-semibold text-primary tabular-nums">
              {COURSES.length} ta fan
            </p>
            <span className="text-xs text-success">Barchasiga kirish ochiq</span>
          </article>

          <article className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">
              Tugatilgan darslar
            </span>
            <p className="font-mono text-2xl font-semibold text-secondary tabular-nums">
              {totalCompletedLessons} ta
            </p>
            <span className="text-xs text-on-surface-variant">
              Real jarayoningiz
            </span>
          </article>

          <article className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">
              Uy vazifalari
            </span>
            <p className="font-mono text-2xl font-semibold text-primary tabular-nums">
              {demoHomeworks.length} ta
            </p>
            <span className="text-xs text-warning">Topshirish kutilmoqda</span>
          </article>

          <article className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">
              Test va Imtihonlar
            </span>
            <p className="font-mono text-2xl font-semibold text-tertiary tabular-nums">
              6-bosqich
            </p>
            <span className="text-xs text-on-surface-variant">
              Keyingi bosqichda qo&apos;shiladi
            </span>
          </article>
        </section>

        {/* COURSES + HOMEWORK GRID */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Active Courses */}
          <div className="xl:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-primary">
                Mening fanlarim va dars xonalari
              </h2>
              <Link
                href="/fanlar"
                className="text-xs font-semibold text-secondary hover:text-primary"
              >
                Katalogga o&apos;tish
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {COURSES.map((course) => {
                const sampleTotal = course.modules.reduce(
                  (acc, m) => acc + m.sampleLessons.length,
                  0
                );
                const doneCount = (completedMap[course.slug] || []).length;
                const percent =
                  sampleTotal > 0
                    ? Math.round((doneCount / sampleTotal) * 100)
                    : 0;

                return (
                  <div
                    key={course.slug}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-base text-primary">
                          {course.name}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {course.category} • {doneCount} / {sampleTotal} namuna
                          dars bajarildi
                        </p>
                      </div>
                      <Link
                        href={`/darslar/${course.slug}`}
                        className="px-3.5 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-xs font-semibold transition-colors"
                      >
                        Darsga kirish
                      </Link>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full bg-secondary rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold text-primary tabular-nums w-9 text-right">
                        {percent}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Homework Panel */}
          <div
            id="uy-vazifalari"
            className="xl:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-5 self-start"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-primary">
                  Uy vazifalari
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-tertiary-container text-tertiary text-xs font-semibold">
                  Namuna
                </span>
              </div>
              <p className="text-sm text-on-surface-variant">
                Har bir dars xonasining ichida uy vazifasini yozib topshirish va
                PDF qo&apos;llanmani yuklab olish mumkin:
              </p>

              <div className="flex flex-col gap-3">
                {demoHomeworks.map((hw) => (
                  <div
                    key={hw.id}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary">
                        {hw.subject}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-warning-container text-warning">
                        {hw.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-primary">
                      {hw.title}
                    </p>
                    <Link
                      href={`/darslar/${hw.slug}`}
                      className="text-xs font-semibold text-secondary hover:text-primary mt-1"
                    >
                      Vazifani bajarish →
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/darslar/matematika"
              className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-secondary text-sm font-semibold transition-colors"
            >
              Dars xonasini ochish
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
