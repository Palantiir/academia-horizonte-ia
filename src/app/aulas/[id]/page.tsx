import { notFound } from "next/navigation";
import { LESSONS, getLessonById } from "@/lib/courseData";
import { LessonView } from "@/components/LessonView";

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ id: lesson.id }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = getLessonById(id);
  if (!lesson) {
    notFound();
  }
  return <LessonView lesson={lesson} />;
}
