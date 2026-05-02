import CourseDetailClient from "../../../components/CourseDetailClient";

export default async function CoursePage({
  params
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <CourseDetailClient courseId={courseId} />;
}
