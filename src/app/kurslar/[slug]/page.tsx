import type { Metadata } from "next";
import { COURSES, getCourseBySlug } from "@/data/courses";
import { mapStaticToLiveCourses } from "@/lib/courses";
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
      title: `Kurs — Imron Yuksalish (imron-yuksalish.uz)`,
      description:
        "Imron Yuksalish platformasidagi zamonaviy onlayn kurslar va kasbiy darslar.",
    };
  }
  return {
    title: `${course.name} — Imron Yuksalish (imron-yuksalish.uz)`,
    description: course.fullDesc,
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const initialCourse =
    mapStaticToLiveCourses().find((c) => c.slug === slug) ?? null;

  return <CourseDetailLiveClient slug={slug} initialCourse={initialCourse} />;
}
