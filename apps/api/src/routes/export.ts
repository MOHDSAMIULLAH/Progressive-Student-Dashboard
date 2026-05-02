import { Router } from "express";
import type { Request } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { assertMentorCanAccessStudent, getCourseProgressForStudent } from "../services/analytics.js";
import { asyncHandler, HttpError } from "../utils/http.js";
import { toCsv } from "../utils/csv.js";

const router = Router();

const resolveStudentId = async (req: Request) => {
  if (req.user!.role === "student") return req.user!.id;

  const studentId = z.string().uuid().safeParse(req.query.studentId);
  if (!studentId.success) {
    throw new HttpError(400, "studentId query parameter is required for mentor exports.");
  }

  await assertMentorCanAccessStudent(req.user!.id, studentId.data);
  return studentId.data;
};

router.use(requireAuth);

router.get(
  "/export/progress.csv",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const courseProgress = await getCourseProgressForStudent(studentId);
    const rows = courseProgress.flatMap((course) =>
      course.lessons.map((lesson) => [
        course.courseTitle,
        course.level,
        lesson.title,
        lesson.status,
        lesson.timeSpentMinutes,
        lesson.completedAt?.toISOString() ?? "",
        course.progressPercent
      ])
    );

    const csv = toCsv(
      ["Course", "Level", "Lesson", "Status", "Time Spent Minutes", "Completed At", "Course Progress Percent"],
      rows
    );

    res.header("Content-Type", "text/csv; charset=utf-8");
    res.header("Content-Disposition", "attachment; filename=\"student-progress.csv\"");
    res.send(csv);
  })
);

export default router;
