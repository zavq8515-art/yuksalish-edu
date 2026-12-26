import Image from "next/image";
import Link from "next/link";

const audienceCategories = [
  {
    id: "abituriyentlar",
    title: "Abituriyentlar",
    description:
      "OTM kirish imtihonlariga majburiy va mutaxassislik fanlari bo'yicha 189.0 ballik simulyatorlar asosida tayyorgarlik.",
    cta: "Tayyorgarlikni boshlash",
    spanClass: "md:col-span-3",
    accentColor: "#6C5CE7",
    accentBg: "rgba(108, 92, 231, 0.16)",
    accentBorder: "rgba(108, 92, 231, 0.35)",
    delayClass: "animate-reveal",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 14l9-5-9-5-9 5 9 5z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
        />
      </svg>
    ),
  },
  {
    id: "talabalar",
    title: "Talabalar",
    description:
      "Universitet fanlari, akademik topshiriqlar, kredit-modul testlari va chuqurlashtirilgan o'quv materiallari.",
    cta: "Fanlarni tanlash",
    spanClass: "md:col-span-3",
    accentColor: "#00D4C8",
    accentBg: "rgba(0, 212, 200, 0.14)",
    accentBorder: "rgba(0, 212, 200, 0.35)",
    delayClass: "animate-reveal-delay-1",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 21h18M4 18h16M6 18V9m4 9V9m4 9V9m4 9V9M3 9l9-6 9 6"
        />
      </svg>
    ),
  },
  {
    id: "oqituvchilar",
    title: "O'qituvchilar",
    description:
      "Attestatsiya va malaka toifasi imtihonlariga pedagogika, metodika va qonunchilik bo'yicha professional tayyorgarlik.",
    cta: "Attestatsiyaga o'tish",
    spanClass: "md:col-span-2",
    accentColor: "#FF6B5E",
    accentBg: "rgba(255, 107, 94, 0.14)",
    accentBorder: "rgba(255, 107, 94, 0.35)",
    delayClass: "animate-reveal-delay-1",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
        />
      </svg>
    ),
  },
  {
    id: "milliy-sertifikat",
    title: "Milliy sertifikat",
    description:
      "Fanlar kesimida A+, A, B+ darajali milliy sertifikat imtihonlari uchun to'liq simulyatsiya va xatolar tahlili.",
    cta: "Sertifikatga tayyorlanish",
    spanClass: "md:col-span-2",
    accentColor: "#34D399",
    accentBg: "rgba(52, 211, 153, 0.14)",
    accentBorder: "rgba(52, 211, 153, 0.35)",
    delayClass: "animate-reveal-delay-2",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 15l-3.5 2 1-4-3-2.5 4-.3L12 6.5l1.5 3.7 4 .3-3 2.5 1 4L12 15z"
        />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
  {
    id: "maktab-oquvchilari",
    title: "Maktab o'quvchilari",
    description:
      "5–11-sinf maktab dasturi, olimpiada tayyorgarligi, video darslar va kundalik bilimlarni mustahkamlash testlari.",
    cta: "Darslarni ko'rish",
    spanClass: "md:col-span-2",
    accentColor: "#FBBF24",
    accentBg: "rgba(251, 191, 36, 0.14)",
    accentBorder: "rgba(251, 191, 36, 0.35)",
    delayClass: "animate-reveal-delay-3",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    ),
  },
];

const ecosystemHighlights = [
  {
    title: "AI Repetitor va xatolar tahlili",
    description:
      "Har bir testdan so'ng sun'iy intellekt xatolaringiz sababini sodda tilda tushuntiradi va zaif mavzular bo'yicha shaxsiy mashqlar tuzadi.",
    accent: "#6C5CE7",
    bg: "rgba(108, 92, 231, 0.15)",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    title: "Haqiqiy imtihon muhiti",
    description:
      "UZBMB (DTM), Milliy sertifikat va Attestatsiya mezonlariga 100% mos vaqtli imtihon simulyatorlari va real natija tahlili.",
    accent: "#00D4C8",
    bg: "rgba(0, 212, 200, 0.15)",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    title: "Mamlakatning eng kuchli ustozlari",
    description:
      "Imron Yuksalish platformasining tajribali, oliy toifali o'qituvchilari tomonidan tayyorlangan tizimli video darslar va PDF qo'llanmalar.",
    accent: "#FF6B5E",
    bg: "rgba(255, 107, 94, 0.15)",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

const weeklyBars = [
  { day: "Du", height: "h-5", color: "bg-brand-primary/40" },
  { day: "Se", height: "h-7", color: "bg-brand-primary/55" },
  { day: "Ch", height: "h-6", color: "bg-brand-primary/45" },
  { day: "Pa", height: "h-9", color: "bg-brand-primary/75" },
  { day: "Ju", height: "h-11", color: "bg-brand-primary" },
  { day: "Sh", height: "h-12", color: "bg-brand-secondary" },
];

export default function Home() {
  return (
    <main className="flex-1 overflow-x-clip">
      {/* CINEMATIC HERO SECTION */}
      <section className="relative border-b border-outline-variant overflow-hidden">
        {/* Ambient Animated Gradient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-[110px] animate-glow-pulse"
          style={{ backgroundColor: "rgba(108, 92, 231, 0.28)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-24 w-[380px] h-[380px] rounded-full blur-[110px] animate-glow-pulse"
          style={{ backgroundColor: "rgba(0, 212, 200, 0.2)" }}
        />

        {/* Floating Geometric Shapes representing knowledge & modern professions */}
        <svg
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-14 right-[44%] w-20 h-20 opacity-45 animate-float-slow"
          viewBox="0 0 80 80"
          fill="none"
        >
          <polygon
            points="40,6 72,24 72,56 40,74 8,56 8,24"
            stroke="#6C5CE7"
            strokeWidth="1.5"
          />
          <polygon
            points="40,18 60,30 60,50 40,62 20,50 20,30"
            stroke="#00D4C8"
            strokeWidth="1.2"
          />
          <circle cx="40" cy="40" r="4" fill="#FF6B5E" />
        </svg>

        <svg
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-16 left-[46%] w-16 h-16 opacity-40 animate-float-slower"
          viewBox="0 0 64 64"
          fill="none"
        >
          <circle
            cx="32"
            cy="32"
            r="24"
            stroke="#00D4C8"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />
          <path
            d="M22 32l7 7 13-14"
            stroke="#6C5CE7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-6 flex flex-col gap-7 animate-reveal">
            <div className="inline-flex items-center gap-2.5 self-start px-4 py-1.5 rounded-full bg-surface-lowest/90 border border-outline-variant">
              <span className="w-2 h-2 rounded-full bg-brand-secondary shadow-[0_0_10px_#00D4C8]" />
              <span className="text-xs font-semibold text-on-surface-variant tracking-wide">
                Imron Yuksalish • Raqamli ta&apos;lim ekotizimi
              </span>
            </div>

            <h1 className="font-display font-bold tracking-tight leading-[1.15] text-[clamp(1.55rem,4.4vw,3.5rem)] text-on-surface break-words">
              Bilimingizni sinang.{" "}
              <span className="gradient-text-hero block mt-1.5">
                Maqsadingizga erishing.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-prose">
              Abituriyentlar, talabalar, o&apos;qituvchilar va maktab
              o&apos;quvchilari uchun barcha fanlardan sifatli video darslar,
              interaktiv testlar va professional imtihonga tayyorgarlik —
              barchasi <strong className="text-on-surface">imron-yuksalish.uz</strong>{" "}
              platformasida.
            </p>

            {/* Single unmistakable Coral CTA */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/fanlar"
                className="btn-coral inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base"
              >
                <span>Ta&apos;limni boshlash</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
              <Link
                href="/fanlar"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-[14px] border border-outline-variant bg-surface-lowest/70 text-on-surface hover:border-brand-secondary/50 hover:bg-surface-low transition-all duration-200 text-sm font-semibold"
              >
                <span>Fanlarni ko&apos;rish</span>
              </Link>
            </div>

            <div className="pt-6 border-t border-outline-variant space-y-2">
              <div className="grid grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-on-surface tabular-nums">
                    15 000+
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    Maqsadli o&apos;quvchilar
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-on-surface tabular-nums">
                    6 ta fan
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    Asosiy kurs va testlar
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-brand-secondary tabular-nums">
                    94.2%
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    Yuqori natija ko&apos;rsatkichi
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-outline">
                * Hozirgi raqamlar va natija kartalari dizayn namuna (demo)
                ko&apos;rsatkichlaridir.
              </p>
            </div>
          </div>

          {/* HERO VISUAL SHOWCASE */}
          <div className="lg:col-span-6 animate-reveal-delay-2">
            <div className="premium-card p-4 sm:p-6 flex flex-col gap-4 relative">
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant bg-surface">
                <div className="relative w-full h-56 sm:h-64">
                  <Image
                    src="/images/hero_student_laptop.jpg"
                    alt="Noutbukda dars tayyorlayotgan Imron Yuksalish o'quvchisi"
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D17]/80 via-transparent to-transparent" />
                </div>
                <div className="p-4 bg-surface-lowest/95 border-t border-outline-variant flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/35 flex items-center justify-center text-brand-secondary shrink-0">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-on-surface">
                        AI Repetitor tahlili (Namuna)
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Logarifmlar mavzusida aniqlik +14% oshdi
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-tertiary-container text-brand-secondary text-xs font-semibold shrink-0">
                    Faol rejim
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-surface-low/90 border border-outline-variant p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface-variant">
                      DTM simulyator natijasi
                    </span>
                    <span className="text-xs font-semibold text-brand-secondary">
                      Tasdiqlangan
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
                      181.6
                    </span>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      / 189.0 ball
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: "96%",
                        background:
                          "linear-gradient(90deg, #6C5CE7 0%, #00D4C8 100%)",
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-surface-low/90 border border-outline-variant p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface-variant">
                      Haftalik o&apos;zlashtirish
                    </span>
                    <span className="text-xs font-semibold text-success bg-success-container px-2.5 py-0.5 rounded-full tabular-nums">
                      +18%
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2 h-12 pt-1">
                    {weeklyBars.map((bar) => (
                      <div
                        key={bar.day}
                        className={`flex-1 rounded-md ${bar.height} ${bar.color}`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface-variant">
                    {weeklyBars.map((bar) => (
                      <span key={bar.day}>{bar.day}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC BENTO GRID: FIVE AUDIENCE CATEGORIES */}
      <section
        id="yonalishlar"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-brand-secondary mb-2">
              Ta&apos;lim yo&apos;nalishlari
            </span>
            <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold text-on-surface leading-tight">
              Kimlar uchun mo&apos;ljallangan?
            </h2>
            <p className="text-base sm:text-lg text-on-surface-variant mt-3 max-w-2xl">
              Har bir ta&apos;lim bosqichi va rasmiy imtihon turi uchun alohida
              metodika, video darslar va baholash tizimi.
            </p>
          </div>
          <Link
            href="/#ekotizim"
            className="text-sm font-semibold text-brand-secondary hover:text-on-surface inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Barcha imkoniyatlarni ko&apos;rish</span>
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
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 items-stretch">
          {audienceCategories.map((category) => (
            <article
              key={category.id}
              className={`premium-card premium-card-hover p-7 flex flex-col justify-between gap-6 ${category.spanClass} ${category.delayClass}`}
            >
              <div className="flex flex-col gap-5">
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: category.accentBg,
                    border: `1px solid ${category.accentBorder}`,
                    color: category.accentColor,
                  }}
                >
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-on-surface">
                    {category.title}
                  </h3>
                  <p className="text-base text-on-surface-variant leading-relaxed mt-2.5">
                    {category.description}
                  </p>
                </div>
              </div>
              <Link
                href="/fanlar"
                className="inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-surface-low border border-outline-variant text-on-surface hover:border-brand-primary/50 hover:bg-brand-primary/20 transition-all duration-200 text-sm font-semibold"
              >
                <span>{category.cta}</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  style={{ color: category.accentColor }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* ECOSYSTEM HIGHLIGHTS */}
      <section
        id="ekotizim"
        className="border-t border-outline-variant bg-surface-lowest/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="mb-10">
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-brand-primary mb-2">
              Ekotizim afzalliklari
            </span>
            <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold text-on-surface leading-tight">
              Nega aynan Imron Yuksalish?
            </h2>
            <p className="text-base sm:text-lg text-on-surface-variant mt-3">
              Zamonaviy texnologiya va kuchli pedagogik tajriba uyg&apos;unligi.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ecosystemHighlights.map((item) => (
              <div
                key={item.title}
                className="premium-card premium-card-hover p-7 flex flex-col gap-4"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: item.bg, color: item.accent }}
                >
                  {item.icon}
                </div>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {item.title}
                </h3>
                <p className="text-base text-on-surface-variant leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section id="boshlash" className="border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="cinema-banner p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-block text-xs font-semibold px-3.5 py-1 rounded-full bg-tertiary-container text-brand-secondary">
                imron-yuksalish.uz
              </span>
              <h2 className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-bold text-on-surface leading-tight">
                Bugunoq bilimingizni sinab ko&apos;ring
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Fanlar katalogi, Top 100 reyting va zamonaviy kurs sahifalari
                bilan o&apos;qishni hoziroq boshlang.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/fanlar"
                className="btn-coral inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base"
              >
                Yo&apos;nalishlarni ko&apos;rish →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
