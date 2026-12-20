import Image from "next/image";
import Link from "next/link";

const audienceCategories = [
  {
    id: "abituriyentlar",
    title: "Abituriyentlar",
    description:
      "OTM kirish imtihonlariga majburiy va mutaxassislik fanlari bo'yicha 189.0 ballik simulyatorlar asosida tayyorgarlik.",
    cta: "Tayyorgarlikni boshlash",
    badgeBg: "bg-secondary-container text-on-secondary-container",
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
    badgeBg: "bg-tertiary-container text-tertiary",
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
    badgeBg: "bg-primary-container text-on-primary-container",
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
    badgeBg: "bg-success-container text-success",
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
    badgeBg: "bg-warning-container text-warning",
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
    iconColor: "text-secondary",
    icon: (
      <svg
        className="w-7 h-7"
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
    iconColor: "text-tertiary",
    icon: (
      <svg
        className="w-7 h-7"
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
    iconColor: "text-primary",
    icon: (
      <svg
        className="w-7 h-7"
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
  { day: "Du", height: "h-5", color: "bg-secondary-container" },
  { day: "Se", height: "h-7", color: "bg-secondary-container" },
  { day: "Ch", height: "h-6", color: "bg-secondary-container" },
  { day: "Pa", height: "h-9", color: "bg-secondary-container" },
  { day: "Ju", height: "h-11", color: "bg-secondary" },
  { day: "Sh", height: "h-12", color: "bg-cyan-accent" },
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* HERO SECTION */}
      <section className="bg-surface-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-tertiary-container text-tertiary">
              <span className="w-2 h-2 rounded-full bg-cyan-accent" />
              <span className="text-xs font-semibold">
                Imron Yuksalish • Raqamli ta&apos;lim ekotizimi
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-primary tracking-tight leading-[1.15]">
              Bilimingizni sinang. Maqsadingizga erishing.
            </h1>

            <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-prose">
              Abituriyentlar, talabalar, o&apos;qituvchilar va maktab
              o&apos;quvchilari uchun barcha fanlardan sifatli video darslar,
              interaktiv testlar va professional imtihonga tayyorgarlik —
              barchasi <strong>imron-yuksalish.uz</strong> platformasida.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <Link
                href="/fanlar"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors duration-150 text-sm font-semibold"
              >
                <span>Ta&apos;limni boshlash</span>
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
                href="/fanlar"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low transition-colors duration-150 text-sm font-semibold"
              >
                <svg
                  className="w-4 h-4 text-secondary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                <span>Fanlarni ko&apos;rish</span>
              </Link>
            </div>

            <div className="pt-6 border-t border-outline-variant space-y-2">
              <div className="grid grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-primary tabular-nums">
                    15 000+
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    Maqsadli o&apos;quvchilar
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-primary tabular-nums">
                    6 ta fan
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    Asosiy kurs va testlar
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-secondary tabular-nums">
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

          {/* HERO VISUAL: Student learning on laptop + Dashboard & Exam Stats */}
          <div className="lg:col-span-6">
            <div className="bg-surface-low border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
              <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-lowest">
                <div className="relative w-full h-56 sm:h-64">
                  <Image
                    src="/images/hero_student_laptop.jpg"
                    alt="Noutbukda dars tayyorlayotgan Imron Yuksalish o'quvchisi"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="p-4 bg-primary text-on-primary flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-cyan-accent shrink-0">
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
                      <p className="text-xs font-semibold text-on-primary">
                        AI Repetitor tahlili (Namuna)
                      </p>
                      <p className="text-xs text-on-primary-container mt-0.5">
                        Logarifmlar mavzusida aniqlik +14% oshdi
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold shrink-0">
                    Faol rejim
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface-variant">
                      DTM simulyator natijasi
                    </span>
                    <span className="text-xs font-semibold text-secondary">
                      Tasdiqlangan
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                      181.6
                    </span>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      / 189.0 ball
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{ width: "96%" }}
                    />
                  </div>
                </div>

                <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface-variant">
                      Haftalik o&apos;zlashtirish
                    </span>
                    <span className="text-xs font-semibold text-success bg-success-container px-2 py-0.5 rounded-full tabular-nums">
                      +18%
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2 h-12 pt-1">
                    {weeklyBars.map((bar) => (
                      <div
                        key={bar.day}
                        className={`flex-1 rounded-sm ${bar.height} ${bar.color}`}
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

      {/* FIVE AUDIENCE CATEGORY CARDS */}
      <section
        id="yonalishlar"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary">
              Kimlar uchun mo&apos;ljallangan?
            </h2>
            <p className="text-base text-on-surface-variant mt-2 max-w-2xl">
              Har bir ta&apos;lim bosqichi va rasmiy imtihon turi uchun alohida
              metodika, video darslar va baholash tizimi.
            </p>
          </div>
          <Link
            href="/#ekotizim"
            className="text-sm font-semibold text-secondary hover:text-primary inline-flex items-center gap-1 transition-colors"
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {audienceCategories.map((category) => (
            <article
              key={category.id}
              className="bg-surface-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-secondary transition-colors duration-150"
            >
              <div className="flex flex-col gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.badgeBg}`}
                >
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    {category.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed mt-2">
                    {category.description}
                  </p>
                </div>
              </div>
              <Link
                href="/#boshlash"
                className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg bg-surface-low text-primary hover:bg-secondary hover:text-on-secondary transition-colors duration-150 text-sm font-semibold"
              >
                <span>{category.cta}</span>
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
            </article>
          ))}
        </div>
      </section>

      {/* ECOSYSTEM HIGHLIGHTS */}
      <section
        id="ekotizim"
        className="bg-surface-low border-t border-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary">
              Nega aynan Imron Yuksalish?
            </h2>
            <p className="text-base text-on-surface-variant mt-2">
              Zamonaviy texnologiya va kuchli pedagogik tajriba uyg&apos;unligi.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ecosystemHighlights.map((item) => (
              <div
                key={item.title}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-3"
              >
                <div className={item.iconColor}>{item.icon}</div>
                <h3 className="font-display text-lg font-bold text-primary">
                  {item.title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section
        id="boshlash"
        className="bg-surface-lowest border-t border-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-primary text-on-primary rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-primary-container text-cyan-accent">
                imron-yuksalish.uz
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Bugunoq bilimingizni sinab ko&apos;ring
              </h2>
              <p className="text-sm sm:text-base text-on-primary-container">
                Keyingi bosqichda Fanlar katalogi, qidiruv tizimi va kurs
                sahifalarini ishga tushiramiz.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/#yonalishlar"
                className="px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue transition-colors text-sm font-semibold"
              >
                Yo&apos;nalishlarni ko&apos;rish
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
