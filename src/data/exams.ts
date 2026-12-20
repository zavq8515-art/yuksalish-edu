export interface ExamQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface SubjectExam {
  slug: string;
  subjectName: string;
  examStandard: string;
  durationMinutes: number;
  questions: ExamQuestion[];
}

export const SUBJECT_EXAMS: SubjectExam[] = [
  {
    slug: "matematika",
    subjectName: "Matematika",
    examStandard: "DTM / Milliy sertifikat (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "math-1",
        topic: "Tenglamalar",
        question: "2x + 7 = 19 tenglamaning ildizini toping.",
        options: ["5", "6", "7", "8"],
        correctIndex: 1,
        explanation: "2x = 19 - 7 = 12, demak x = 12 / 2 = 6.",
      },
      {
        id: "math-2",
        topic: "Foizlar",
        question: "250 sonining 20 foizi nechaga teng?",
        options: ["40", "45", "50", "55"],
        correctIndex: 2,
        explanation: "250 * 20 / 100 = 50.",
      },
      {
        id: "math-3",
        topic: "Logarifmlar",
        question: "log₂(32) ifodaning qiymatini hisoblang.",
        options: ["4", "5", "6", "8"],
        correctIndex: 1,
        explanation: "2⁵ = 32 bo'lgani uchun log₂(32) = 5.",
      },
      {
        id: "math-4",
        topic: "Geometriya",
        question: "To'g'ri burchakli uchburchakning katetlari 6 sm va 8 sm. Gipotenuzani toping.",
        options: ["9 sm", "10 sm", "12 sm", "14 sm"],
        correctIndex: 1,
        explanation: "Pifagor teoremasiga ko'ra: √(6² + 8²) = √(36 + 64) = √100 = 10 sm.",
      },
      {
        id: "math-5",
        topic: "Kvadrat tenglama",
        question: "x² - 5x + 6 = 0 tenglamaning ildizlari yig'indisini toping.",
        options: ["5", "-5", "6", "-6"],
        correctIndex: 0,
        explanation: "Viyet teoremasiga ko'ra x₁ + x₂ = -(-5) = 5 (ildizlari 2 va 3).",
      },
    ],
  },
  {
    slug: "fizika",
    subjectName: "Fizika",
    examStandard: "Milliy sertifikat / DTM (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "phys-1",
        topic: "Kinematika",
        question: "Avtomobil 72 km/soat tezlik bilan harakatlanmoqda. Bu tezlik m/s da nechaga teng?",
        options: ["15 m/s", "20 m/s", "25 m/s", "36 m/s"],
        correctIndex: 1,
        explanation: "km/soat ni m/s ga o'tkazish uchun 3.6 ga bo'lamiz: 72 / 3.6 = 20 m/s.",
      },
      {
        id: "phys-2",
        topic: "Dinamika",
        question: "Massasi 4 kg bo'lgan jismga 20 N kuch ta'sir qilmoqda. Jismning tezlanishini toping.",
        options: ["4 m/s²", "5 m/s²", "6 m/s²", "80 m/s²"],
        correctIndex: 1,
        explanation: "Nyutonning ikkinchi qonuni: a = F / m = 20 / 4 = 5 m/s².",
      },
      {
        id: "phys-3",
        topic: "Elektr",
        question: "Qarshiligi 10 Om bo'lgan o'tkazgich uchlarida kuchlanish 50 V. Tok kuchini toping.",
        options: ["0.2 A", "5 A", "40 A", "500 A"],
        correctIndex: 1,
        explanation: "Om qonuniga ko'ra: I = U / R = 50 / 10 = 5 A.",
      },
      {
        id: "phys-4",
        topic: "Energiya",
        question: "Massasi 2 kg bo'lgan jism 3 m/s tezlik bilan harakatlanmoqda. Uning kinetik energiyasi qancha?",
        options: ["6 J", "9 J", "12 J", "18 J"],
        correctIndex: 1,
        explanation: "Ek = (m * v²) / 2 = (2 * 9) / 2 = 9 J.",
      },
      {
        id: "phys-5",
        topic: "Optika",
        question: "Yorug'likning vakuumdagi tezligi taxminan nechaga teng?",
        options: ["3 · 10⁵ m/s", "3 · 10⁶ m/s", "3 · 10⁸ m/s", "3 · 10¹⁰ m/s"],
        correctIndex: 2,
        explanation: "Yorug'likning vakuumdagi tezligi c ≈ 3 · 10⁸ m/s (300 000 km/s).",
      },
    ],
  },
  {
    slug: "ona-tili-va-adabiyot",
    subjectName: "Ona tili va adabiyot",
    examStandard: "Milliy sertifikat / Attestatsiya (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "uzb-1",
        topic: "Fonetika",
        question: "O'zbek adabiy tilida nechta unli tovush mavjud?",
        options: ["5 ta", "6 ta", "7 ta", "8 ta"],
        correctIndex: 1,
        explanation: "O'zbek adabiy tilida 6 ta unli tovush bor: a, o, i, u, o', e.",
      },
      {
        id: "uzb-2",
        topic: "Morfologiya",
        question: "Qaysi qatorda faqat sifat so'z turkumiga oid so'zlar berilgan?",
        options: [
          "kitob, daftar, qalam",
          "baland, tiniq, chaqqon",
          "yugurdi, o'qidi, yozdi",
          "besh, o'n, yuz",
        ],
        correctIndex: 1,
        explanation: "'Baland', 'tiniq', 'chaqqon' — belgi bildiruvchi sifatlar.",
      },
      {
        id: "uzb-3",
        topic: "Adabiyot",
        question: "Alisher Navoiyning 'Xamsa' asari nechta dostondan iborat?",
        options: ["3 ta", "4 ta", "5 ta", "6 ta"],
        correctIndex: 2,
        explanation: "'Xamsa' arabcha 'beshlik' degani bo'lib, 5 ta yirik dostondan iborat.",
      },
      {
        id: "uzb-4",
        topic: "Sintaksis",
        question: "Gapning bosh bo'laklari qaysilar?",
        options: [
          "Aniqlovchi va to'ldiruvchi",
          "Ega va kesim",
          "Hol va kesim",
          "Ega va to'ldiruvchi",
        ],
        correctIndex: 1,
        explanation: "Ega va kesim gapning bosh bo'laklari hisoblanadi.",
      },
      {
        id: "uzb-5",
        topic: "Imlo",
        question: "Qaysi so'z imlo jihatidan to'g'ri yozilgan?",
        options: ["Muallim", "Mualim", "Muollim", "Mo'allim"],
        correctIndex: 0,
        explanation: "To'g'ri imlo shakli — 'Muallim' (qo'sh 'l' bilan yoziladi).",
      },
    ],
  },
  {
    slug: "tarix",
    subjectName: "Tarix",
    examStandard: "DTM / Milliy sertifikat (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "hist-1",
        topic: "Temuriylar davri",
        question: "Amir Temur qaysi yilda tavallud topgan?",
        options: ["1336-yil", "1342-yil", "1370-yil", "1405-yil"],
        correctIndex: 0,
        explanation: "Sohibqiron Amir Temur 1336-yil 9-aprelda Kesh (Shahrisabz) yaqinida tug'ilgan.",
      },
      {
        id: "hist-2",
        topic: "Mustaqillik davri",
        question: "O'zbekiston Respublikasining Davlat mustaqilligi qachon e'lon qilingan?",
        options: [
          "1990-yil 20-iyun",
          "1991-yil 31-avgust",
          "1991-yil 8-dekabr",
          "1992-yil 2-iyul",
        ],
        correctIndex: 1,
        explanation: "1991-yil 31-avgustda Mustaqillik e'lon qilinib, 1-sentabr Mustaqillik kuni etib belgilangan.",
      },
      {
        id: "hist-3",
        topic: "Konstitutsiya",
        question: "O'zbekiston Respublikasining birinchi Konstitutsiyasi qachon qabul qilingan?",
        options: [
          "1991-yil 1-sentabr",
          "1991-yil 18-noyabr",
          "1992-yil 8-dekabr",
          "1993-yil 2-sentabr",
        ],
        correctIndex: 2,
        explanation: "O'zbekiston Konstitutsiyasi 1992-yil 8-dekabrda qabul qilingan.",
      },
      {
        id: "hist-4",
        topic: "Ilk uyg'onish davri",
        question: "Mirzo Ulug'bek rasadxonasi qaysi shaharda bunyod etilgan?",
        options: ["Buxoro", "Xiva", "Samarqand", "Toshkent"],
        correctIndex: 2,
        explanation: "Mirzo Ulug'bek 1424–1428-yillarda Samarqandda mashhur rasadxonani qurdirgan.",
      },
      {
        id: "hist-5",
        topic: "Qadimgi tarix",
        question: "Buyuk Ipak yo'liga qaysi asrda asos solingan?",
        options: [
          "Miloddan avvalgi II asr",
          "Milodiy V asr",
          "Milodiy IX asr",
          "Milodiy XIV asr",
        ],
        correctIndex: 0,
        explanation: "Buyuk Ipak yo'li miloddan avvalgi II asrda shakllana boshlagan.",
      },
    ],
  },
  {
    slug: "rus-tili",
    subjectName: "Rus tili",
    examStandard: "Attestatsiya / DTM (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "rus-1",
        topic: "Padejlar",
        question: "Rus tilida jami nechta kelishik (padej) bor?",
        options: ["4 ta", "5 ta", "6 ta", "7 ta"],
        correctIndex: 2,
        explanation: "Rus tilida 6 ta padej mavjud: Именительный, Родительный, Дательный, Винительный, Творительный, Предложный.",
      },
      {
        id: "rus-2",
        topic: "Rod (Jins)",
        question: "'Окно' so'zi qaysi jinsga (rod) kiradi?",
        options: [
          "Мужской род",
          "Женский род",
          "Средний род",
          "Ko'plik shakli",
        ],
        correctIndex: 2,
        explanation: "'-о' va '-е' bilan tugaydigan otlar odatda Средний род ga kiradi (окно, море).",
      },
      {
        id: "rus-3",
        topic: "Predloglar",
        question: "'Я иду ___ школу' gapida qaysi predlog to'g'ri keladi?",
        options: ["в", "на", "из", "от"],
        correctIndex: 0,
        explanation: "Yo'nalishni bildirishda 'школа' so'zi bilan 'в' predlogi ishlatiladi: 'Я иду в школу'.",
      },
      {
        id: "rus-4",
        topic: "Ko'plik shakli",
        question: "'Книга' so'zining ko'plik shakli qaysi?",
        options: ["Книгы", "Книги", "Книгов", "Книгах"],
        correctIndex: 1,
        explanation: "'г' harfidan keyin rus tilida 'ы' emas, 'и' yoziladi: книги.",
      },
      {
        id: "rus-5",
        topic: "Fe'l tuslanishi",
        question: "'Мы ___ русский язык' gapiga qaysi fe'l mos keladi?",
        options: ["изучаю", "изучаешь", "изучаем", "изучают"],
        correctIndex: 2,
        explanation: "'Мы' (biz) olmoshi bilan fe'l '-ем' qo'shimchasini oladi: мы изучаем.",
      },
    ],
  },
  {
    slug: "ingliz-tili",
    subjectName: "Ingliz tili",
    examStandard: "CEFR / Milliy sertifikat (Namuna)",
    durationMinutes: 5,
    questions: [
      {
        id: "eng-1",
        topic: "Tenses",
        question: "She ___ to school every day.",
        options: ["go", "goes", "going", "gone"],
        correctIndex: 1,
        explanation: "Present Simple zamonida 3-shaxs birlik (He/She/It) bilan fe'lga -s/-es qo'shiladi: goes.",
      },
      {
        id: "eng-2",
        topic: "Articles",
        question: "I saw ___ elephant at the zoo yesterday.",
        options: ["a", "an", "the", "-"],
        correctIndex: 1,
        explanation: "'Elephant' unli tovush bilan boshlangani va birinchi marta tilga olingani uchun 'an' ishlatiladi.",
      },
      {
        id: "eng-3",
        topic: "Past Simple",
        question: "They ___ a great movie last night.",
        options: ["watch", "watches", "watched", "watching"],
        correctIndex: 2,
        explanation: "'Last night' o'tgan zamonni bildiradi, shuning uchun Past Simple shakli 'watched' ishlatiladi.",
      },
      {
        id: "eng-4",
        topic: "Conditionals",
        question: "If it rains tomorrow, we ___ at home.",
        options: ["stay", "stayed", "will stay", "would stay"],
        correctIndex: 2,
        explanation: "First Conditional qoidasi: If + Present Simple, will + V1 (will stay).",
      },
      {
        id: "eng-5",
        topic: "Prepositions",
        question: "The exam starts ___ 9:00 AM.",
        options: ["in", "on", "at", "to"],
        correctIndex: 2,
        explanation: "Aniq soat vaqti oldidan har doim 'at' predlogi ishlatiladi (at 9:00 AM).",
      },
    ],
  },
];

export function getExamBySlug(slug: string): SubjectExam | undefined {
  return SUBJECT_EXAMS.find((exam) => exam.slug === slug);
}
