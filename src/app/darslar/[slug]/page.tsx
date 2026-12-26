import type { Metadata } from "next";
import LessonRoomClient from "@/components/LessonRoomClient";
import { COURSES, getCourseBySlug } from "@/data/courses";
import { mapStaticToLiveCourses } from "@/lib/courses";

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
      title: "Dars xonasi — Imron Yuksalish",
      description: "Video darslar, fayllar va uy vazifalari.",
    };
  }
  return {
    title: `${course.name} — Dars xonasi | Imron Yuksalish`,
    description: `${course.name} fani bo'yicha video darslar, fayllar va uy vazifalari.`,
  };
}

export default async function DarsXonasiPage({ params }: PageProps) {
  const { slug } = await params;
  const initialCourse =
    mapStaticToLiveCourses().find((c) => c.slug === slug) ?? null;

  return <LessonRoomClient slug={slug} initialCourse={initialCourse} />;
}
