import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COURSES, getCourseBySlug } from "@/data/courses";
import CourseDetailLiveClient from "@/components/CourseDetailLiveClient";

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

  return <CourseDetailLiveClient course={course} />;
}
