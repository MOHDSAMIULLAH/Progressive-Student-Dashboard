import { and, asc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { courses, lessonProgress, lessons } from "../db/schema.js";
import { HttpError } from "../utils/http.js";

export const getLessonsForCourse = async (courseId: string, studentId?: string) => {
  const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) {
    throw new HttpError(404, "Course not found.");
  }

  const rows = await db
    .select({
      id: lessons.id,
      courseId: lessons.courseId,
      title: lessons.title,
      content: lessons.content,
      durationMinutes: lessons.durationMinutes,
      orderIndex: lessons.orderIndex,
      status: lessonProgress.status,
      timeSpentMinutes: lessonProgress.timeSpentMinutes,
      completedAt: lessonProgress.completedAt,
      lastActivityAt: lessonProgress.lastActivityAt
    })
    .from(lessons)
    .leftJoin(
      lessonProgress,
      studentId
        ? and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.studentId, studentId))
        : eq(lessonProgress.lessonId, lessons.id)
    )
    .where(eq(lessons.courseId, courseId))
    .orderBy(asc(lessons.orderIndex));

  return {
    course,
    lessons: rows.map((row) => ({
      ...row,
      status: row.status ?? "not_started",
      timeSpentMinutes: row.timeSpentMinutes ?? 0
    }))
  };
};

export const getLessonById = async (lessonId: string, studentId?: string) => {
  const [row] = await db
    .select({
      id: lessons.id,
      courseId: lessons.courseId,
      courseTitle: courses.title,
      title: lessons.title,
      content: lessons.content,
      durationMinutes: lessons.durationMinutes,
      orderIndex: lessons.orderIndex,
      status: lessonProgress.status,
      timeSpentMinutes: lessonProgress.timeSpentMinutes,
      completedAt: lessonProgress.completedAt
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .leftJoin(
      lessonProgress,
      studentId
        ? and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.studentId, studentId))
        : eq(lessonProgress.lessonId, lessons.id)
    )
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!row) {
    throw new HttpError(404, "Lesson not found.");
  }

  return {
    ...row,
    status: row.status ?? "not_started",
    timeSpentMinutes: row.timeSpentMinutes ?? 0
  };
};
