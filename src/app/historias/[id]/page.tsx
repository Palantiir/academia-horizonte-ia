import { notFound } from "next/navigation";
import { STORIES, getStoryById } from "@/lib/courseData";
import { StoryView } from "@/components/StoryView";

export function generateStaticParams() {
  return STORIES.map((story) => ({ id: story.id }));
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const story = getStoryById(id);
  if (!story) {
    notFound();
  }
  return <StoryView story={story} />;
}
