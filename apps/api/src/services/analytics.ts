import { and, asc, desc, eq, gte } from "drizzle-orm";
import { db } from "../db/client.js";
import { activityEvents, courses, enrollments, lessonProgress, lessons, recommendations } from "../db/schema.js";
import { getUserById } from "./auth.js";
import { buildAdaptiveRecommendations } from "./recommendations.js";
import { HttpError } from "../utils/http.js";

export type LessonProgressStatus = "not_started" | "in_progress" | "completed";

export type LessonProgressItem = {
  id: string;
  title: string;
  orderIndex: number;
  durationMinutes: number;
  status: LessonProgressStatus;
  timeSpentMinutes: number;
  completedAt: Date | null;
  lastActivityAt: Date | null;
};

export type CourseProgressItem = {
  courseId: string;
  courseTitle: string;
  description: string;
  level: string;
  color: string;
  estimatedHours: number;
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  timeSpentMinutes: number;
  nextLesson?: {
    id: string;
    title: string;
  };
  lessons: LessonProgressItem[];
};

export type ActivityListItem = {
  id: string;
  eventType: string;
  courseId: string;
  courseTitle: string;
  lessonId: string | null;
  lessonTitle: string | null;
  timeSpentMinutes: number;
  metadata: Record<string, unknown>;
  occurredAt: Date;
};

export type TimeSeriesPoint = {
  date: string;
  minutes: number;
  sessions: number;
};

export const toDateKey = (value: Date | string) => {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
};

export const buildDailyTimeSeries = (
  events: Array<{ occurredAt: Date | string; timeSpentMinutes: number }>,
  days = 14,
  endDate = new Date()
): TimeSeriesPoint[] => {
  const byDate = new Map<string, TimeSeriesPoint>();
  const end = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - offset);
    const key = toDateKey(date);
    byDate.set(key, { date: key, minutes: 0, sessions: 0 });
  }

  for (const event of events) {
    const key = toDateKey(event.occurredAt);
    const bucket = byDate.get(key);
    if (!bucket) continue;

    bucket.minutes += event.timeSpentMinutes;
    bucket.sessions += 1;
  }

  return [...byDate.values()];
};

export const getCourseProgressForStudent = async (studentId: string): Promise<CourseProgressItem[]> => {
  const rows = await db
    .select({
      courseId: courses.id,
      courseTitle: courses.title,
      description: courses.description,
      level: courses.level,
      color: courses.color,
      estimatedHours: courses.estimatedHours,
      lessonId: lessons.id,
      lessonTitle: lessons.title,
      orderIndex: lessons.orderIndex,
      durationMinutes: lessons.durationMinutes,
      status: lessonProgress.status,
      timeSpentMinutes: lessonProgress.timeSpentMinutes,
      completedAt: lessonProgress.completedAt,
      lastActivityAt: lessonProgress.lastActivityAt
    })
    .from(enrollments)
    .innerJoin(courses, eq(enrollments.courseId, courses.id))
    .innerJoin(lessons, eq(lessons.courseId, courses.id))
    .leftJoin(
      lessonProgress,
      and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.studentId, studentId))
    )
    .where(eq(enrollments.studentId, studentId))
    .orderBy(asc(courses.title), asc(lessons.orderIndex));

  const courseMap = new Map<string, Omit<CourseProgressItem, "completedLessons" | "totalLessons" | "progressPercent" | "timeSpentMinutes" | "nextLesson">>();

  for (const row of rows) {
    const existing = courseMap.get(row.courseId);
    const course =
      existing ??
      {
        courseId: row.courseId,
        courseTitle: row.courseTitle,
        description: row.description,
        level: row.level,
        color: row.color,
        estimatedHours: row.estimatedHours,
        lessons: []
      };

    course.lessons.push({
      id: row.lessonId,
      title: row.lessonTitle,
      orderIndex: row.orderIndex,
      durationMinutes: row.durationMinutes,
      status: row.status ?? "not_started",
      timeSpentMinutes: row.timeSpentMinutes ?? 0,
      completedAt: row.completedAt,
      lastActivityAt: row.lastActivityAt
    });

    courseMap.set(row.courseId, course);
  }

  return [...courseMap.values()].map((course) => {
    const completedLessons = course.lessons.filter((lesson) => lesson.status === "completed").length;
    const totalLessons = course.lessons.length;
    const timeSpentMinutes = course.lessons.reduce((sum, lesson) => sum + lesson.timeSpentMinutes, 0);
    const nextLesson = course.lessons.find((lesson) => lesson.status !== "completed");

    return {
      ...course,
      completedLessons,
      totalLessons,
      timeSpentMinutes,
      progressPercent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      nextLesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title } : undefined
    };
  });
};

export const getCompletionStatusForCourses = (courseProgress: CourseProgressItem[]) => {
  const counts: Record<LessonProgressStatus, number> = {
    completed: 0,
    in_progress: 0,
    not_started: 0
  };

  for (const course of courseProgress) {
    for (const lesson of course.lessons) {
      counts[lesson.status] += 1;
    }
  }

  return [
    { name: "Completed", value: counts.completed, color: "#16a34a" },
    { name: "In progress", value: counts.in_progress, color: "#2563eb" },
    { name: "Not started", value: counts.not_started, color: "#f59e0b" }
  ];
};

export const getDashboardSummary = (courseProgress: CourseProgressItem[]) => {
  const totalLessons = courseProgress.reduce((sum, course) => sum + course.totalLessons, 0);
  const completedLessons = courseProgress.reduce((sum, course) => sum + course.completedLessons, 0);
  const totalTimeMinutes = courseProgress.reduce((sum, course) => sum + course.timeSpentMinutes, 0);
  const averageProgress =
    courseProgress.length === 0
      ? 0
      : Math.round(courseProgress.reduce((sum, course) => sum + course.progressPercent, 0) / courseProgress.length);

  return {
    activeCourses: courseProgress.length,
    completedLessons,
    totalLessons,
    totalTimeMinutes,
    averageProgress
  };
};

export const getTimeSeriesForStudent = async (studentId: string, days = 14) => {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - (days - 1));
  start.setUTCHours(0, 0, 0, 0);

  const events = await db
    .select({
      occurredAt: activityEvents.occurredAt,
      timeSpentMinutes: activityEvents.timeSpentMinutes
    })
    .from(activityEvents)
    .where(and(eq(activityEvents.studentId, studentId), gte(activityEvents.occurredAt, start)))
    .orderBy(asc(activityEvents.occurredAt));

  return buildDailyTimeSeries(events, days);
};

export const getRecentActivityForStudent = async (studentId: string, limit = 12): Promise<ActivityListItem[]> => {
  return db
    .select({
      id: activityEvents.id,
      eventType: activityEvents.eventType,
      courseId: activityEvents.courseId,
      courseTitle: courses.title,
      lessonId: activityEvents.lessonId,
      lessonTitle: lessons.title,
      timeSpentMinutes: activityEvents.timeSpentMinutes,
      metadata: activityEvents.metadata,
      occurredAt: activityEvents.occurredAt
    })
    .from(activityEvents)
    .innerJoin(courses, eq(activityEvents.courseId, courses.id))
    .leftJoin(lessons, eq(activityEvents.lessonId, lessons.id))
    .where(eq(activityEvents.studentId, studentId))
    .orderBy(desc(activityEvents.occurredAt))
    .limit(limit);
};

export const getOpenRecommendationsForStudent = async (studentId: string) => {
  return db
    .select({
      id: recommendations.id,
      title: recommendations.title,
      reason: recommendations.reason,
      priority: recommendations.priority,
      courseId: recommendations.courseId,
      lessonId: recommendations.lessonId,
      createdAt: recommendations.createdAt
    })
    .from(recommendations)
    .where(and(eq(recommendations.studentId, studentId), eq(recommendations.status, "open")))
    .orderBy(desc(recommendations.createdAt))
    .limit(4);
};

export const getStudentDashboard = async (studentId: string) => {
  const [user, courseProgress, timeSeries, recentActivity, savedRecommendations] = await Promise.all([
    getUserById(studentId),
    getCourseProgressForStudent(studentId),
    getTimeSeriesForStudent(studentId),
    getRecentActivityForStudent(studentId),
    getOpenRecommendationsForStudent(studentId)
  ]);

  const adaptiveRecommendations = buildAdaptiveRecommendations(
    courseProgress.map((course) => ({
      courseId: course.courseId,
      courseTitle: course.courseTitle,
      progressPercent: course.progressPercent,
      completedLessons: course.completedLessons,
      totalLessons: course.totalLessons,
      timeSpentMinutes: course.timeSpentMinutes,
      nextLesson: course.nextLesson
    }))
  );

  return {
    user,
    summary: getDashboardSummary(courseProgress),
    courses: courseProgress,
    timeSeries,
    completionStatus: getCompletionStatusForCourses(courseProgress),
    recentActivity,
    recommendations: [
      ...savedRecommendations.map((recommendation) => ({ ...recommendation, source: "saved" as const })),
      ...adaptiveRecommendations
    ].slice(0, 6)
  };
};

export const assertMentorCanAccessStudent = async (mentorId: string, studentId: string) => {
  const [row] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(and(eq(enrollments.mentorId, mentorId), eq(enrollments.studentId, studentId)))
    .limit(1);

  if (!row) {
    throw new HttpError(403, "This student is not assigned to the current mentor.");
  }
};
