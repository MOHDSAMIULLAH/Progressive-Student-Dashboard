import { Router } from "express";
import type { Request } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  assertMentorCanAccessStudent,
  getCompletionStatusForCourses,
  getCourseProgressForStudent,
  getDashboardSummary,
  getOpenRecommendationsForStudent,
  getStudentDashboard,
  getTimeSeriesForStudent
} from "../services/analytics.js";
import { buildAdaptiveRecommendations } from "../services/recommendations.js";
import { asyncHandler, HttpError } from "../utils/http.js";

const router = Router();

const resolveStudentId = async (req: Request) => {
  if (req.user!.role === "student") {
    return req.user!.id;
  }

  const studentId = z.string().uuid().safeParse(req.query.studentId);
  if (!studentId.success) {
    throw new HttpError(400, "studentId query parameter is required for mentor analytics.");
  }

  await assertMentorCanAccessStudent(req.user!.id, studentId.data);
  return studentId.data;
};

router.use(requireAuth);

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const dashboard = await getStudentDashboard(studentId);
    res.json(dashboard);
  })
);

router.get(
  "/summary",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const courseProgress = await getCourseProgressForStudent(studentId);
    res.json(getDashboardSummary(courseProgress));
  })
);

router.get(
  "/course-progress",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    res.json({ courses: await getCourseProgressForStudent(studentId) });
  })
);

router.get(
  "/time-series",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const days = z.coerce.number().min(7).max(60).default(14).parse(req.query.days ?? 14);
    res.json({ series: await getTimeSeriesForStudent(studentId, days) });
  })
);

router.get(
  "/completion-status",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const courseProgress = await getCourseProgressForStudent(studentId);
    res.json({ distribution: getCompletionStatusForCourses(courseProgress) });
  })
);

router.get(
  "/recommendations",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const [courseProgress, savedRecommendations] = await Promise.all([
      getCourseProgressForStudent(studentId),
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

    res.json({
      recommendations: [
        ...savedRecommendations.map((recommendation) => ({ ...recommendation, source: "saved" as const })),
        ...adaptiveRecommendations
      ]
    });
  })
);

export default router;
