import { COURSES, getCourseBySlug } from "@/data/courses";
import { createClient } from "@/lib/supabase/client";

export interface LiveCourse {
  slug: string;
  name: string;
  category: string;
  examType: string;
  level: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  priceLabel: string;
  outcomes: string[];
  sortOrder: number;
  teacher: {
    name: string;
    role: string;
    bio: string;
    avatar: string | null;
  };
}

interface DbCourseRow {
  slug: string;
  name: string;
  category: string;
  exam_type: string;
  level: string;
  title: string;
  short_desc: string;
  full_desc: string;
  price_label: string;
  outcomes: string[] | null;
  sort_order: number | null;
}

export const COURSE_CATEGORY_SUGGESTIONS = [
  "Aniq fanlar",
  "Gumanitar fanlar",
  "Tillar",
  "IT va dasturlash",
  "Kasb va soha",
  "Biznes va moliya",
  "Dizayn va ijod",
];

export const COURSE_EXAM_SUGGESTIONS = [
  "Abituriyent (DTM)",
  "Milliy sertifikat",
  "Kasbiy tayyorlov",
  "Attestatsiya",
  "Maktab va Talabalar",
];

export const COURSE_LEVEL_SUGGESTIONS = [
  "Boshlang'ich",
  "O'rta",
  "Chuqurlashtirilgan",
  "Noldan professionalgacha",
];

export function slugifyCourseName(input: string): string {
  return input
    .toLowerCase()
    .replace(/['ʻʼ`’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function mapStaticToLiveCourses(): LiveCourse[] {
  return COURSES.map((c, idx) => ({
    slug: c.slug,
    name: c.name,
    category: c.category,
    examType: c.examType,
    level: c.level,
    title: c.title,
    shortDesc: c.shortDesc,
    fullDesc: c.fullDesc,
    priceLabel: c.priceLabel,
    outcomes: c.outcomes,
    sortOrder: idx + 1,
    teacher: {
      name: c.teacher.name,
      role: c.teacher.role,
      bio: c.teacher.bio,
      avatar: c.teacher.avatar || null,
    },
  }));
}

function mapDbRowToLiveCourse(row: DbCourseRow): LiveCourse {
  const staticMatch = getCourseBySlug(row.slug);
  return {
    slug: row.slug,
    name: row.name,
    category: row.category || "Kasb va soha",
    examType: row.exam_type || "Kasbiy tayyorlov",
    level: row.level || "Boshlang'ich",
    title: row.title || row.name,
    shortDesc: row.short_desc || "",
    fullDesc: row.full_desc || row.short_desc || "",
    priceLabel: row.price_label || "290 000 so'm",
    outcomes:
      Array.isArray(row.outcomes) && row.outcomes.length > 0
        ? row.outcomes
        : [
            `${row.name} yo'nalishida tizimli bilim va amaliy ko'nikmalar`,
            "Video darslar, yuklab olinadigan materiallar va uy vazifalari",
          ],
    sortOrder: row.sort_order ?? 10,
    teacher: staticMatch
      ? {
          name: staticMatch.teacher.name,
          role: staticMatch.teacher.role,
          bio: staticMatch.teacher.bio,
          avatar: staticMatch.teacher.avatar || null,
        }
      : {
          name: `Imron Yuksalish — ${row.name} ustozi`,
          role: `${row.name} yo'nalishi o'qituvchisi`,
          bio: "Tajribali mutaxassis va amaliyotchi ustoz.",
          avatar: null,
        },
  };
}

export async function fetchLiveCourses(): Promise<LiveCourse[]> {
  const supabase = createClient();
  if (!supabase) return mapStaticToLiveCourses();

  const [coursesRes, settingsRes] = await Promise.all([
    supabase
      .from("courses")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("course_settings").select("course_slug, price_label"),
  ]);

  const priceMap: Record<string, string> = {};
  if (settingsRes.data) {
    for (const r of settingsRes.data) {
      if (r.price_label) priceMap[r.course_slug] = r.price_label;
    }
  }

  // Agar courses jadvali hali yaratilmagan bo'lsa, eski 6 ta fanni qaytaramiz
  if (coursesRes.error || !coursesRes.data || coursesRes.data.length === 0) {
    return mapStaticToLiveCourses().map((c) => ({
      ...c,
      priceLabel: priceMap[c.slug] || c.priceLabel,
    }));
  }

  return (coursesRes.data as DbCourseRow[]).map((row) => {
    const mapped = mapDbRowToLiveCourse(row);
    return {
      ...mapped,
      priceLabel: priceMap[mapped.slug] || mapped.priceLabel,
    };
  });
}

export async function fetchLiveCourseBySlug(
  slug: string
): Promise<LiveCourse | null> {
  const supabase = createClient();
  const staticMatch = getCourseBySlug(slug);

  if (!supabase) {
    if (!staticMatch) return null;
    return mapStaticToLiveCourses().find((c) => c.slug === slug) ?? null;
  }

  const [courseRes, priceRes] = await Promise.all([
    supabase.from("courses").select("*").eq("slug", slug).maybeSingle(),
    supabase
      .from("course_settings")
      .select("price_label")
      .eq("course_slug", slug)
      .maybeSingle(),
  ]);

  if (courseRes.data) {
    const mapped = mapDbRowToLiveCourse(courseRes.data as DbCourseRow);
    return {
      ...mapped,
      priceLabel: priceRes.data?.price_label || mapped.priceLabel,
    };
  }

  if (staticMatch) {
    const mapped = mapStaticToLiveCourses().find((c) => c.slug === slug)!;
    return {
      ...mapped,
      priceLabel: priceRes.data?.price_label || mapped.priceLabel,
    };
  }

  return null;
}
