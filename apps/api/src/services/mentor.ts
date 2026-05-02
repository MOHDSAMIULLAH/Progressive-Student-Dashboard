import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { enrollments, users } from "../db/schema.js";
import { getCourseProgressForStudent, getDashboardSummary, getRecentActivityForStudent } from "./analytics.js";

export const getMentorStudents = async (mentorId: string) => {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt
    })
    .from(enrollments)
    .innerJoin(users, eq(enrollments.studentId, users.id))
    .where(eq(enrollments.mentorId, mentorId));

  const uniqueStudents = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    uniqueStudents.set(row.id, row);
  }

  return [...uniqueStudents.values()].sort((a, b) => a.name.localeCompare(b.name));
};

export const getMentorDashboard = async (mentorId: string) => {
  const students = await getMentorStudents(mentorId);
  const studentSummaries = await Promise.all(
    students.map(async (student) => {
      const [courses, recentActivity] = await Promise.all([
        getCourseProgressForStudent(student.id),
        getRecentActivityForStudent(student.id, 1)
      ]);
      const summary = getDashboardSummary(courses);
      const lastActivityAt = recentActivity[0]?.occurredAt ?? null;
      const riskLevel = summary.averageProgress < 45 || !lastActivityAt ? "high" : summary.averageProgress < 70 ? "medium" : "low";

      return {
        ...student,
        summary,
        lastActivityAt,
        riskLevel,
        courses: courses.map((course) => ({
          courseId: course.courseId,
          courseTitle: course.courseTitle,
          progressPercent: course.progressPercent,
          completedLessons: course.completedLessons,
          totalLessons: course.totalLessons,
          color: course.color
        }))
      };
    })
  );

  const totalStudents = studentSummaries.length;
  const averageProgress =
    totalStudents === 0
      ? 0
      : Math.round(studentSummaries.reduce((sum, student) => sum + student.summary.averageProgress, 0) / totalStudents);
  const totalTimeMinutes = studentSummaries.reduce((sum, student) => sum + student.summary.totalTimeMinutes, 0);
  const completedLessons = studentSummaries.reduce((sum, student) => sum + student.summary.completedLessons, 0);
  const atRiskStudents = studentSummaries.filter((student) => student.riskLevel === "high").length;

  return {
    summary: {
      totalStudents,
      averageProgress,
      totalTimeMinutes,
      completedLessons,
      atRiskStudents
    },
    students: studentSummaries
  };
};
