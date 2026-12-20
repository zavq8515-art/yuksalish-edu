export type SubjectCategory =
  | "Aniq fanlar"
  | "Tillar"
  | "Gumanitar fanlar";

export type ExamType =
  | "Abituriyent (DTM)"
  | "Milliy sertifikat"
  | "Attestatsiya"
  | "Maktab va Talabalar";

export type CourseLevel = "Boshlang'ich" | "O'rta" | "Chuqurlashtirilgan";

export interface CourseModule {
  number: number;
  title: string;
  lessonsCount: number;
  duration: string;
  summary: string;
  sampleLessons: {
    title: string;
    duration: string;
    isFreePreview?: boolean;
  }[];
}

export interface Course {
  slug: string;
  name: string;
  title: string;
  category: SubjectCategory;
  shortDesc: string;
  fullDesc: string;
  examType: ExamType;
  level: CourseLevel;
  lessonsCount: number;
  testsCount: number;
  duration: string;
  priceLabel: string;
  isFree: boolean;
  rating: string;
  reviewsCount: number;
  studentsCount: string;
  updatedAt: string;
  teacher: {
    name: string;
    role: string;
    bio: string;
    experience: string;
    graduates: string;
    avatar?: string;
  };
  outcomes: string[];
  modules: CourseModule[];
}

/**
 * Imron Yuksalish (imron-yuksalish.uz) — Hozirgi 6 ta asosiy fan.
 * Keyinchalik yangi fan qo'shish uchun shu ro'yxatga yangi obyekt qo'shish kifoya
 * (4-bosqichdan boshlab bu ma'lumotlar Supabase bazasiga ko'chiriladi).
 * Eslatma: Narxlar, o'quvchilar soni va sharhlar hozircha namuna (demo) ma'lumotlardir.
 */
export const COURSES: Course[] = [
  {
    slug: "matematika",
    name: "Matematika",
    title: "Matematika: DTM va Milliy sertifikatga mukammal tayyorgarlik",
    category: "Aniq fanlar",
    shortDesc:
      "Algebra, geometriya va DTM hamda Milliy sertifikat masalalarini tizimli yechish strategiyalari.",
    fullDesc:
      "Noldan boshlab murakkab parametrli tenglamalar, stereometriya va Milliy sertifikat masalalarigacha — 5 modulli tizimli video kurs va interaktiv testlar to'plami.",
    examType: "Abituriyent (DTM)",
    level: "Chuqurlashtirilgan",
    lessonsCount: 96,
    testsCount: 210,
    duration: "68 soat",
    priceLabel: "290 000 so'm",
    isFree: false,
    rating: "5.0",
    reviewsCount: 184,
    studentsCount: "3 420+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Matematika ustozi",
      role: "Oliy toifali matematika o'qituvchisi",
      bio: "Ko'p yillik pedagogik tajribaga ega. Yuzlab o'quvchilari OTM grantlari va Milliy sertifikat A/A+ darajalarini qo'lga kiritgan.",
      experience: "12+ yil",
      graduates: "3 400+",
      avatar: "/images/instructor_math.jpg",
    },
    outcomes: [
      "Algebraik ifodalar, tenglamalar va tengsizliklarni tez yechish usullari",
      "Trigonometriya, logarifmik va ko'rsatkichli funksiyalar to'liq tahlili",
      "Planimetriya va stereometriya masalalarini chizma orqali tushunish",
      "DTM va Milliy sertifikat testlarini vaqt ichida xatosiz ishlash",
    ],
    modules: [
      {
        number: 1,
        title: "Kirish va asoslar",
        lessonsCount: 14,
        duration: "9 soat",
        summary: "Sonlar to'plamlari, kasrlar, foizlar va proporsiya masalalari.",
        sampleLessons: [
          {
            title: "1.1. Sonlar to'plamlari va bo'linish belgilari",
            duration: "32:15",
            isFreePreview: true,
          },
          {
            title: "1.2. Kasrlar, foizlar va proporsiya masalalari",
            duration: "38:20",
          },
        ],
      },
      {
        number: 2,
        title: "Algebra va funksiyalar",
        lessonsCount: 26,
        duration: "18 soat",
        summary: "Tenglamalar, tengsizliklar, logarifmlar, hosila va integral.",
        sampleLessons: [
          { title: "2.1. Kvadrat va ratsional tenglamalar", duration: "41:10" },
          { title: "2.2. Logarifmik ifodalar va tengsizliklar", duration: "45:00" },
        ],
      },
      {
        number: 3,
        title: "Geometriya: Planimetriya va Stereometriya",
        lessonsCount: 24,
        duration: "19 soat",
        summary: "Uchburchaklar, aylanalar, fazoviy jismlar va yuzalar.",
        sampleLessons: [
          { title: "3.1. Uchburchaklar va ularning xossalari", duration: "39:40" },
        ],
      },
      {
        number: 4,
        title: "Testlar va xatolar tahlili",
        lessonsCount: 20,
        duration: "14 soat",
        summary: "Har bir bob bo'yicha saralangan DTM va Milliy sertifikat testlari.",
        sampleLessons: [
          { title: "4.1. Eng ko'p uchraydigan 30 ta xato tahlili", duration: "36:00" },
        ],
      },
      {
        number: 5,
        title: "Yakuniy imtihon simulyatori",
        lessonsCount: 12,
        duration: "8 soat",
        summary: "To'liq vaqtli sinov imtihonlari va yakuniy tavsiyalar.",
        sampleLessons: [
          { title: "5.1. 3 soatlik to'liq DTM sinov imtihoni", duration: "180:00" },
        ],
      },
    ],
  },
  {
    slug: "fizika",
    name: "Fizika",
    title: "Fizika: Mexanikadan Kvant fizikasigacha to'liq kurs",
    category: "Aniq fanlar",
    shortDesc:
      "Mexanika, elektr, optika va atom fizikasi bo'yicha aniq formulalar, tahlillar va testlar.",
    fullDesc:
      "Murakkab fizik hodisalarni sodda hayotiy misollar bilan tushuntiruvchi, DTM va Milliy sertifikat talablariga to'liq moslashtirilgan video kurs.",
    examType: "Milliy sertifikat",
    level: "Chuqurlashtirilgan",
    lessonsCount: 78,
    testsCount: 165,
    duration: "54 soat",
    priceLabel: "280 000 so'm",
    isFree: false,
    rating: "4.9",
    reviewsCount: 142,
    studentsCount: "2 650+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Fizika ustozi",
      role: "Oliy toifali fizika o'qituvchisi",
      bio: "Fizika masalalarini grafik va mantiqiy usullar bilan tez yechish metodikasi muallifi.",
      experience: "10+ yil",
      graduates: "2 600+",
      avatar: "/images/instructor_physics.jpg",
    },
    outcomes: [
      "Kinematika va dinamika masalalarini xatosiz yechish",
      "Molekulyar fizika va termodinamika qonunlarini amalda qo'llash",
      "Elektr zanjirlari, magnit maydon va optika masalalari tahlili",
      "Milliy sertifikat va DTM testlarida vaqtni to'g'ri taqsimlash",
    ],
    modules: [
      {
        number: 1,
        title: "Mexanika asoslari",
        lessonsCount: 18,
        duration: "12 soat",
        summary: "Kinematika, Nyuton qonunlari, ish va energiya saqlanish qonuni.",
        sampleLessons: [
          {
            title: "1.1. To'g'ri chiziqli tekis va tekis tezlanuvchan harakat",
            duration: "34:10",
            isFreePreview: true,
          },
          { title: "1.2. Nyuton qonunlari va kuchlar tahlili", duration: "40:15" },
        ],
      },
      {
        number: 2,
        title: "Molekulyar fizika va termodinamika",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Ideal gaz qonunlari, issiqlik dvigatellari va izojarayonlar.",
        sampleLessons: [
          { title: "2.1. Mendeleyev-Klapeyron tenglamasi", duration: "35:20" },
        ],
      },
      {
        number: 3,
        title: "Elektr va magnetizm",
        lessonsCount: 20,
        duration: "14 soat",
        summary: "Elektrostatika, o'zgarmas tok, Om qonuni va elektromagnit induksiya.",
        sampleLessons: [
          { title: "3.1. Zanjirlarni hisoblashning tezkor usullari", duration: "42:00" },
        ],
      },
      {
        number: 4,
        title: "Optika va kvant fizikasi",
        lessonsCount: 14,
        duration: "10 soat",
        summary: "Linzalar, yorug'lik interferensiyasi, fotoeffekt va yadro fizikasi.",
        sampleLessons: [
          { title: "4.1. Fotoeffekt uchun Eynshteyn tenglamasi", duration: "31:45" },
        ],
      },
      {
        number: 5,
        title: "Imtihon simulyatori va tahlil",
        lessonsCount: 10,
        duration: "7 soat",
        summary: "Real vaqtli Milliy sertifikat va DTM blok testlari.",
        sampleLessons: [
          { title: "5.1. Yakuniy kompleks sinov testi", duration: "150:00" },
        ],
      },
    ],
  },
  {
    slug: "ona-tili-va-adabiyot",
    name: "Ona tili va adabiyot",
    title: "Ona tili va adabiyot: Milliy sertifikat, DTM va Attestatsiya",
    category: "Tillar",
    shortDesc:
      "Fonetika, morfologiya, sintaksis, badiiy asarlar tahlili va esse yozish bo'yicha mukammal kurs.",
    fullDesc:
      "Ona tili qoidalari, matn bilan ishlash, adabiyotdan badiiy tahlil va Milliy sertifikatning yozma esse qismiga 100% tayyorgarlik.",
    examType: "Milliy sertifikat",
    level: "Chuqurlashtirilgan",
    lessonsCount: 64,
    testsCount: 145,
    duration: "44 soat",
    priceLabel: "240 000 so'm",
    isFree: false,
    rating: "4.9",
    reviewsCount: 210,
    studentsCount: "4 100+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Ona tili ustozi",
      role: "Oliy toifali ona tili va adabiyot o'qituvchisi",
      bio: "Milliy sertifikat va o'qituvchilar attestatsiyasi bo'yicha yuqori natijali tayyorlov kurslari muallifi.",
      experience: "11+ yil",
      graduates: "4 100+",
    },
    outcomes: [
      "Fonetika, leksikologiya, morfologiya va sintaksisni mukammal bilish",
      "Ilmiy va badiiy matnlarni tez tahlil qilib, to'g'ri javob topish",
      "Milliy sertifikat uchun yuqori balli esse yozish tuzilmasi",
      "O'zbek va jahon adabiyoti asarlarining eng muhim tahlillari",
    ],
    modules: [
      {
        number: 1,
        title: "Fonetika va imlo qoidalari",
        lessonsCount: 12,
        duration: "8 soat",
        summary: "Unli va undosh tovushlar, bo'g'in, urg'u va imlo me'yorlari.",
        sampleLessons: [
          {
            title: "1.1. Imlo qoidalari va ko'p xato qilinadigan so'zlar",
            duration: "29:40",
            isFreePreview: true,
          },
          { title: "1.2. Tovush o'zgarishlari tahlili", duration: "33:15" },
        ],
      },
      {
        number: 2,
        title: "Morfologiya va so'z turkumlari",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Mustaqil va yordamchi so'z turkumlari hamda qo'shimchalar.",
        sampleLessons: [
          { title: "2.1. Fe'l shakllari va nisbatlari", duration: "37:00" },
        ],
      },
      {
        number: 3,
        title: "Sintaksis va punktuatsiya",
        lessonsCount: 14,
        duration: "10 soat",
        summary: "Gap bo'laklari, qo'shma gap turlari va tinish belgilari.",
        sampleLessons: [
          { title: "3.1. Ergashgan qo'shma gaplar tahlili", duration: "34:50" },
        ],
      },
      {
        number: 4,
        title: "Adabiyot va badiiy tahlil",
        lessonsCount: 12,
        duration: "8 soat",
        summary: "Mumtoz va zamonaviy adabiyot vakillari hamda g'azal tahlili.",
        sampleLessons: [
          { title: "4.1. G'azal tahlili va badiiy san'atlar", duration: "39:10" },
        ],
      },
      {
        number: 5,
        title: "Esse yozish va yakuniy sinovlar",
        lessonsCount: 10,
        duration: "7 soat",
        summary: "Milliy sertifikat esse mezonlari va to'liq test simulyatorlari.",
        sampleLessons: [
          { title: "5.1. A+ darajadagi esse yozish qoidalari", duration: "41:00" },
        ],
      },
    ],
  },
  {
    slug: "tarix",
    name: "Tarix",
    title: "Tarix: O'zbekiston va Jahon tarixi to'liq tayyorlov kursi",
    category: "Gumanitar fanlar",
    shortDesc:
      "O'zbekiston va jahon tarixi xronologiyasi, xaritalar, sanalar va tarixiy manbalar bilan ishlash.",
    fullDesc:
      "6-sinfdan 11-sinfgacha bo'lgan barcha darsliklar asosida xronologik jadvallar, xarita testlari va abituriyentlar uchun maxsus yodlash usullari.",
    examType: "Abituriyent (DTM)",
    level: "O'rta",
    lessonsCount: 68,
    testsCount: 180,
    duration: "45 soat",
    priceLabel: "230 000 so'm",
    isFree: false,
    rating: "4.9",
    reviewsCount: 129,
    studentsCount: "2 180+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Tarix ustozi",
      role: "Oliy toifali tarix o'qituvchisi",
      bio: "Tarixiy sanalar va voqealarni mantiqiy zanjir orqali oson eslab qolish tizimi muallifi.",
      experience: "9+ yil",
      graduates: "2 100+",
    },
    outcomes: [
      "Qadimgi davrdan hozirgi kungacha O'zbekiston tarixi xronologiyasi",
      "Jahon tarixidagi asosiy davlatlar, sulolalar va urushlar tahlili",
      "Tarixiy xaritalar va manbalar asosidagi murakkab testlarni yechish",
      "Majburiy va mutaxassislik tarix blokidan yuqori ball olish",
    ],
    modules: [
      {
        number: 1,
        title: "Qadimgi dunyo va ilk davlatchilik",
        lessonsCount: 14,
        duration: "9 soat",
        summary: "Eng qadimgi odamlar, Baqtriya, So'g'diyona, Xorazm va qadimgi sivilizatsiyalar.",
        sampleLessons: [
          {
            title: "1.1. O'rta Osiyodagi ilk davlat birlashmalari",
            duration: "31:20",
            isFreePreview: true,
          },
          { title: "1.2. Xarita bilan ishlash asoslari", duration: "27:45" },
        ],
      },
      {
        number: 2,
        title: "O'rta asrlar va Temuriylar davri",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Ilk va so'nggi o'rta asr davlatlari, Amir Temur va Temuriylar renessansi.",
        sampleLessons: [
          { title: "2.1. Amir Temur davlati boshqaruv tizimi", duration: "36:30" },
        ],
      },
      {
        number: 3,
        title: "Xonliklar davri va Yangi tarix",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Buxoro, Xiva va Qo'qon xonliklari hamda jahon yangi tarixi.",
        sampleLessons: [
          { title: "3.1. Uch xonlik qiyosiy tahlili", duration: "38:15" },
        ],
      },
      {
        number: 4,
        title: "Eng yangi tarix va Mustaqillik davri",
        lessonsCount: 12,
        duration: "8 soat",
        summary: "XX–XXI asr voqealari va O'zbekiston mustaqillik yillari.",
        sampleLessons: [
          { title: "4.1. Mustaqil O'zbekiston islohotlari xronologiyasi", duration: "33:00" },
        ],
      },
      {
        number: 5,
        title: "DTM va Milliy sertifikat simulyatori",
        lessonsCount: 10,
        duration: "6 soat",
        summary: "Xronologik ketma-ketlik va manbali sinov testlari.",
        sampleLessons: [
          { title: "5.1. To'liq tarix imtihoni tahlili", duration: "90:00" },
        ],
      },
    ],
  },
  {
    slug: "rus-tili",
    name: "Rus tili",
    title: "Rus tili: Grammatika, so'zlashuv va Attestatsiya tayyorgarligi",
    category: "Tillar",
    shortDesc:
      "Rus tili grammatikasi, kelishiklar (padejlar), so'z boyligi, muloqot va imtihon testlari.",
    fullDesc:
      "Abituriyentlar, o'qituvchilar attestatsiyasi va rus tilini ravon o'rganmoqchi bo'lganlar uchun bosqichma-bosqich amaliy video darslar.",
    examType: "Attestatsiya",
    level: "O'rta",
    lessonsCount: 52,
    testsCount: 110,
    duration: "34 soat",
    priceLabel: "210 000 so'm",
    isFree: false,
    rating: "4.8",
    reviewsCount: 118,
    studentsCount: "1 950+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Rus tili ustozi",
      role: "Oliy toifali rus tili va adabiyoti o'qituvchisi",
      bio: "O'zbek auditoriyasi uchun rus tili kelishiklari va grammatikasini sodda tushuntirish bo'yicha mutaxassis.",
      experience: "10+ yil",
      graduates: "1 900+",
    },
    outcomes: [
      "Rus tilidagi 6 ta kelishik (padej) ni xatosiz qo'llash",
      "Fe'l zamonlari, turlari (vid) va harakat fe'llarini mukammal tushunish",
      "Attestatsiya va DTM rus tili test topshiriqlarini tez yechish",
      "Kundalik va akademik mavzularda erkin muloqot qilish",
    ],
    modules: [
      {
        number: 1,
        title: "Fonetika va asosiy grammatika",
        lessonsCount: 10,
        duration: "6 soat",
        summary: "Rodlar, ko'plik shakllari, sifatlar va asosiy gap tuzilishi.",
        sampleLessons: [
          {
            title: "1.1. Otlarning jinsi (rod) va ko'plik shakli",
            duration: "28:10",
            isFreePreview: true,
          },
          { title: "1.2. Asosiy gap qurish qoidalari", duration: "31:00" },
        ],
      },
      {
        number: 2,
        title: "Kelishiklar (Padejlar) tizimi",
        lessonsCount: 14,
        duration: "10 soat",
        summary: "Barcha 6 ta padejning qo'llanilishi va predloglar bilan ishlatilishi.",
        sampleLessons: [
          { title: "2.1. Roditelniy va Datelniy padejlar farqi", duration: "36:25" },
        ],
      },
      {
        number: 3,
        title: "Fe'llar va sintaksis",
        lessonsCount: 12,
        duration: "8 soat",
        summary: "Tugallangan va tugallanmagan fe'llar, qo'shma gaplar.",
        sampleLessons: [
          { title: "3.1. Harakat fe'llari (idti / xodit)", duration: "33:40" },
        ],
      },
      {
        number: 4,
        title: "Matn bilan ishlash va leksika",
        lessonsCount: 8,
        duration: "5 soat",
        summary: "O'qib tushunish, sinonimlar va frazeologizmlar.",
        sampleLessons: [
          { title: "4.1. Imtihon matnlarini tez tahlil qilish", duration: "29:50" },
        ],
      },
      {
        number: 5,
        title: "Attestatsiya va DTM test simulyatori",
        lessonsCount: 8,
        duration: "5 soat",
        summary: "Haqiqiy imtihon formatidagi to'liq sinov testlari.",
        sampleLessons: [
          { title: "5.1. Attestatsiya namunaviy test tahlili", duration: "60:00" },
        ],
      },
    ],
  },
  {
    slug: "ingliz-tili",
    name: "Ingliz tili",
    title: "Ingliz tili: CEFR B2/C1, IELTS va Milliy sertifikat kursi",
    category: "Tillar",
    shortDesc:
      "Grammatika, Reading, Listening, Writing va Speaking ko'nikmalarini tizimli rivojlantirish.",
    fullDesc:
      "Milliy sertifikat (CEFR B2/C1), IELTS va OTM kirish imtihonlari uchun 4 ta asosiy til ko'nikmasini qamrab oluvchi zamonaviy kurs.",
    examType: "Milliy sertifikat",
    level: "Chuqurlashtirilgan",
    lessonsCount: 82,
    testsCount: 150,
    duration: "58 soat",
    priceLabel: "320 000 so'm",
    isFree: false,
    rating: "4.9",
    reviewsCount: 235,
    studentsCount: "3 890+",
    updatedAt: "Dekabr, 2026",
    teacher: {
      name: "Imron Yuksalish — Ingliz tili ustozi",
      role: "C1 / IELTS 8.0 sertifikatli ingliz tili ustozi",
      bio: "CEFR va IELTS imtihonlariga samarali tayyorlov metodikasi bilan 3 800 dan ortiq o'quvchiga dars bergan.",
      experience: "9+ yil",
      graduates: "3 800+",
      avatar: "/images/instructor_english.jpg",
    },
    outcomes: [
      "Ingliz tili grammatikasini B2/C1 darajasida xatosiz qo'llash",
      "Listening va Reading bo'limlarida yuqori aniqlik bilan ishlash",
      "CEFR va IELTS Writing (Essay & Letter) yozish shablonlari",
      "Speaking qismida ravon, ishonchli va akademik javob berish",
    ],
    modules: [
      {
        number: 1,
        title: "Asosiy grammatika va zamonlar tizimi",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Barcha zamonlar, Passive Voice, Conditionals va Modals.",
        sampleLessons: [
          {
            title: "1.1. English Tenses — Barcha zamonlar bitta tizimda",
            duration: "37:15",
            isFreePreview: true,
          },
          { title: "1.2. Conditionals va Mixed Conditionals", duration: "34:00" },
        ],
      },
      {
        number: 2,
        title: "Reading va akademik lug'at",
        lessonsCount: 18,
        duration: "13 soat",
        summary: "True/False/Not Given, Matching Headings va tezkor o'qish texnikalari.",
        sampleLessons: [
          { title: "2.1. Reading savol turlari strategiyasi", duration: "40:20" },
        ],
      },
      {
        number: 3,
        title: "Listening strategiyalari",
        lessonsCount: 16,
        duration: "11 soat",
        summary: "Eshitib tushunish, kalit so'zlarni ilg'ash va chalg'ituvchilardan qochish.",
        sampleLessons: [
          { title: "3.1. Listening Part 1–4 tahlili", duration: "35:45" },
        ],
      },
      {
        number: 4,
        title: "Writing: Letter va Essay mahorati",
        lessonsCount: 18,
        duration: "13 soat",
        summary: "Formal/Informal xatlar va akademik esse yozish tuzilmasi.",
        sampleLessons: [
          { title: "4.1. Yuqori balli Opinion Essay tuzish", duration: "42:10" },
        ],
      },
      {
        number: 5,
        title: "Speaking va Mock Exam simulyatori",
        lessonsCount: 14,
        duration: "10 soat",
        summary: "To'liq CEFR/IELTS sinov imtihonlari va javoblar tahlili.",
        sampleLessons: [
          { title: "5.1. To'liq CEFR B2 Mock Exam", duration: "120:00" },
        ],
      },
    ],
  },
];

export function getCourseBySlug(slug: string): Course | undefined {
  return COURSES.find((course) => course.slug === slug);
}
