import { and, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { activityEvents, lessonProgress, lessons } from "../db/schema.js";
import { HttpError } from "../utils/http.js";

export type ActivityEventInput = {
  studentId: string;
  courseId: string;
  lessonId?: string;
  eventType: "lesson_started" | "lesson_completed" | "quiz_attempted" | "study_session" | "recommendation_viewed";
  timeSpentMinutes?: number;
  metadata?: Record<string, unknown>;
};

export const createActivityEvent = async (input: ActivityEventInput) => {
  if (input.lessonId) {
    const [lesson] = await db
      .select({ id: lessons.id, courseId: lessons.courseId })
      .from(lessons)
      .where(eq(lessons.id, input.lessonId))
      .limit(1);

    if (!lesson || lesson.courseId !== input.courseId) {
      throw new HttpError(400, "The lesson does not belong to the selected course.");
    }
  }

  const now = new Date();
  const minutes = Math.max(0, input.timeSpentMinutes ?? 0);

  const [event] = await db
    .insert(activityEvents)
    .values({
      studentId: input.studentId,
      courseId: input.courseId,
      lessonId: input.lessonId,
      eventType: input.eventType,
      timeSpentMinutes: minutes,
      metadata: input.metadata ?? {},
      occurredAt: now
    })
    .returning();

  if (input.lessonId && input.eventType !== "recommendation_viewed") {
    const [existing] = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.studentId, input.studentId), eq(lessonProgress.lessonId, input.lessonId)))
      .limit(1);

    const nextStatus = input.eventType === "lesson_completed" ? "completed" : existing?.status ?? "in_progress";
    const nextTimeSpent = (existing?.timeSpentMinutes ?? 0) + minutes;

    if (existing) {
      await db
        .update(lessonProgress)
        .set({
          status: nextStatus,
          timeSpentMinutes: nextTimeSpent,
          completedAt: nextStatus === "completed" ? existing.completedAt ?? now : existing.completedAt,
          lastActivityAt: now
        })
        .where(eq(lessonProgress.id, existing.id));
    } else {
      await db.insert(lessonProgress).values({
        studentId: input.studentId,
        lessonId: input.lessonId,
        status: nextStatus,
        timeSpentMinutes: nextTimeSpent,
        completedAt: nextStatus === "completed" ? now : undefined,
        lastActivityAt: now
      });
    }
  }

  return event;
};
