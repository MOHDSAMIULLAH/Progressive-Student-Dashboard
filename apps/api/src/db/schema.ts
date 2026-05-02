import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["student", "mentor"]);
export const lessonStatusEnum = pgEnum("lesson_status", ["not_started", "in_progress", "completed"]);
export const activityEventTypeEnum = pgEnum("activity_event_type", [
  "lesson_started",
  "lesson_completed",
  "quiz_attempted",
  "study_session",
  "recommendation_viewed"
]);
export const recommendationPriorityEnum = pgEnum("recommendation_priority", ["low", "medium", "high"]);
export const recommendationStatusEnum = pgEnum("recommendation_status", ["open", "dismissed", "completed"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  emailIdx: uniqueIndex("users_email_idx").on(table.email),
  roleIdx: index("users_role_idx").on(table.role)
}));

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description").notNull(),
  level: varchar("level", { length: 80 }).notNull(),
  color: varchar("color", { length: 24 }).notNull().default("#2563eb"),
  estimatedHours: integer("estimated_hours").notNull().default(8),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  content: text("content").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(30),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  courseOrderIdx: uniqueIndex("lessons_course_order_idx").on(table.courseId, table.orderIndex)
}));

export const enrollments = pgTable("enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  mentorId: uuid("mentor_id").references(() => users.id, { onDelete: "set null" }),
  targetCompletionDate: timestamp("target_completion_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  studentCourseIdx: uniqueIndex("enrollments_student_course_idx").on(table.studentId, table.courseId),
  mentorIdx: index("enrollments_mentor_idx").on(table.mentorId)
}));

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  status: lessonStatusEnum("status").notNull().default("not_started"),
  timeSpentMinutes: integer("time_spent_minutes").notNull().default(0),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  studentLessonIdx: uniqueIndex("lesson_progress_student_lesson_idx").on(table.studentId, table.lessonId),
  progressStatusIdx: index("lesson_progress_status_idx").on(table.status)
}));

export const activityEvents = pgTable("activity_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  eventType: activityEventTypeEnum("event_type").notNull(),
  timeSpentMinutes: integer("time_spent_minutes").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  studentOccurredIdx: index("activity_events_student_occurred_idx").on(table.studentId, table.occurredAt),
  courseIdx: index("activity_events_course_idx").on(table.courseId)
}));

export const recommendations = pgTable("recommendations", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  title: varchar("title", { length: 180 }).notNull(),
  reason: text("reason").notNull(),
  priority: recommendationPriorityEnum("priority").notNull().default("medium"),
  status: recommendationStatusEnum("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
  studentStatusIdx: index("recommendations_student_status_idx").on(table.studentId, table.status)
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type ActivityEvent = typeof activityEvents.$inferSelect;
export type Recommendation = typeof recommendations.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
