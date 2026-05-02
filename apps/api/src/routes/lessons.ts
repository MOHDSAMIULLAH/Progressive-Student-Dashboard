import { Router } from "express";
import type { Request } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { assertMentorCanAccessStudent } from "../services/analytics.js";
import { getLessonById, getLessonsForCourse } from "../services/lessons.js";
import { asyncHandler, HttpError } from "../utils/http.js";

const router = Router();

const resolveStudentId = async (req: Request) => {
  if (req.user!.role === "student") return req.user!.id;

  const studentId = z.string().uuid().safeParse(req.query.studentId);
  if (!studentId.success) {
    throw new HttpError(400, "studentId query parameter is required for mentor lesson progress.");
  }

  await assertMentorCanAccessStudent(req.user!.id, studentId.data);
  return studentId.data;
};

router.use(requireAuth);

router.get(
  "/courses/:courseId/lessons",
  asyncHandler(async (req, res) => {
    const courseId = z.string().uuid().parse(req.params.courseId);
    const studentId = await resolveStudentId(req);
    res.json(await getLessonsForCourse(courseId, studentId));
  })
);

router.get(
  "/lessons/:lessonId",
  asyncHandler(async (req, res) => {
    const lessonId = z.string().uuid().parse(req.params.lessonId);
    const studentId = await resolveStudentId(req);
    res.json(await getLessonById(lessonId, studentId));
  })
);

export default router;
