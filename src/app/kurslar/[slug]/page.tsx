import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSES, getCourseBySlug } from "@/data/courses";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) {
    return {
      title: "Kurs topilmadi — Imron Yuksalish",
    };
  }
  return {
    title: `${course.name} — Imron Yuksalish (imron-yuksalish.uz)`,
    description: course.fullDesc,
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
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

            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-cyan-accent">★</span>
                <span className="font-mono font-semibold tabular-nums">
                  {course.rating}
                </span>
                <span className="text-on-primary-container">
                  ({course.reviewsCount} ta namuna sharh)
                </span>
              </div>
              <div className="text-on-primary-container tabular-nums">
                {course.studentsCount} o&apos;quvchi (namuna)
              </div>
              <div className="text-on-primary-container">
                Yangilangan: {course.updatedAt}
              </div>
            </div>
          </div>

          {/* ENROLLMENT SIDEBAR CARD */}
          <aside className="lg:col-span-4 bg-surface-lowest text-on-surface border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-on-surface-variant">
                  Kurs narxi (namuna)
                </span>
                <p className="font-display text-2xl sm:text-3xl font-bold text-primary tabular-nums mt-0.5">
                  {course.priceLabel}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-success-container text-success text-xs font-semibold">
                To&apos;liq kirish
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 py-4 border-y border-outline-variant text-center">
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {course.modules.length} ta
                </p>
                <p className="text-xs text-on-surface-variant">Modul</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {course.lessonsCount} ta
                </p>
                <p className="text-xs text-on-surface-variant">Video dars</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {course.duration}
                </p>
                <p className="text-xs text-on-surface-variant">Davomiylik</p>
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

            <a
              href="#dastur"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-lg border border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low transition-colors duration-150 text-sm font-semibold"
            >
              Kurs dasturini ko&apos;rish
            </a>

            <p className="text-xs text-on-surface-variant leading-relaxed">
              Ro&apos;yxatdan o&apos;tish va kursga yozilish funksiyasi keyingi
              bosqichda (4-bosqich — Supabase hisob tizimi) ishga tushiriladi.
            </p>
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

          {/* 5-MODULE CURRICULUM */}
          <div id="dastur" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-primary">
                Kurs o&apos;quv dasturi
              </h2>
              <span className="text-sm text-on-surface-variant tabular-nums">
                {course.modules.length} modul • {course.lessonsCount} dars •{" "}
                {course.duration}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {course.modules.map((mod, idx) => (
                <details
                  key={mod.number}
                  open={idx === 0}
                  className="bg-surface-lowest border border-outline-variant rounded-xl p-5 group"
                >
                  <summary className="flex flex-wrap items-center justify-between gap-3 cursor-pointer list-none">
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          mod.number === course.modules.length
                            ? "px-2.5 py-1 rounded-md bg-primary text-on-primary text-xs font-semibold"
                            : "px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold"
                        }
                      >
                        {mod.number}-modul
                      </span>
                      <span className="font-display font-bold text-base text-primary">
                        {mod.title}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm text-on-surface-variant tabular-nums">
                      {mod.lessonsCount} dars • {mod.duration}
                    </span>
                  </summary>

                  <div className="mt-4 pt-4 border-t border-outline-variant flex flex-col gap-3">
                    <p className="text-sm text-on-surface-variant">
                      {mod.summary}
                    </p>
                    <div className="flex flex-col gap-2.5 pt-1">
                      {mod.sampleLessons.map((lesson) => (
                        <div
                          key={lesson.title}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="text-on-surface">{lesson.title}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {lesson.isFreePreview && (
                              <span className="px-2.5 py-0.5 rounded-full bg-tertiary-container text-tertiary text-xs font-semibold">
                                Bepul ko&apos;rish
                              </span>
                            )}
                            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                              {lesson.duration}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* INSTRUCTOR PROFILE SIDEBAR */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-lg font-bold text-primary">
              Kurs o&apos;qituvchisi
            </h2>
            <div className="flex items-center gap-4">
              {course.teacher.avatar ? (
                <Image
                  src={course.teacher.avatar}
                  alt={course.teacher.name}
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center font-display font-bold text-xl shrink-0">
                  {course.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-display font-bold text-base text-primary">
                  {course.teacher.name}
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {course.teacher.role}
                </p>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {course.teacher.bio}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline-variant">
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {course.teacher.experience}
                </p>
                <p className="text-xs text-on-surface-variant">Tajriba</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-primary tabular-nums">
                  {course.teacher.graduates}
                </p>
                <p className="text-xs text-on-surface-variant">Bitiruvchilar</p>
              </div>
            </div>
          </div>

          <div className="bg-surface-low border border-outline-variant rounded-2xl p-5 flex flex-col gap-2">
            <h3 className="font-display font-bold text-sm text-primary">
              Kursga nimalar kiradi?
            </h3>
            <ul className="text-xs text-on-surface-variant space-y-2 mt-1">
              <li>• {course.lessonsCount} ta tizimli HD video dars</li>
              <li>• {course.testsCount} ta interaktiv test va xatolar tahlili</li>
              <li>• Yuklab olinadigan PDF konspektlar</li>
              <li>• Yakuniy elektron sertifikat</li>
            </ul>
          </div>
        </aside>
      </section>
    </main>
  );
}
