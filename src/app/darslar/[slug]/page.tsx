import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonRoomClient from "@/components/LessonRoomClient";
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
    return { title: "Dars topilmadi — Yuksalish Edu" };
  }
  return {
    title: `${course.name} — Dars xonasi | Yuksalish Edu`,
    description: `${course.name} fani bo'yicha video darslar, PDF konspektlar va uy vazifalari.`,
  };
}

export default async function DarsXonasiPage({ params }: PageProps) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  return <LessonRoomClient course={course} />;
}
