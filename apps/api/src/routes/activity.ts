import { Router } from "express";
import type { Request } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { assertMentorCanAccessStudent, getRecentActivityForStudent } from "../services/analytics.js";
import { createActivityEvent } from "../services/activity.js";
import { asyncHandler, HttpError, parseLimit } from "../utils/http.js";

const router = Router();

const createActivitySchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  eventType: z.enum(["lesson_started", "lesson_completed", "quiz_attempted", "study_session", "recommendation_viewed"]),
  timeSpentMinutes: z.number().int().min(0).max(600).optional(),
  metadata: z.record(z.unknown()).optional()
});

const resolveStudentId = async (req: Request) => {
  if (req.user!.role === "student") return req.user!.id;

  const studentId = z.string().uuid().safeParse(req.query.studentId);
  if (!studentId.success) {
    throw new HttpError(400, "studentId query parameter is required for mentor activity.");
  }

  await assertMentorCanAccessStudent(req.user!.id, studentId.data);
  return studentId.data;
};

router.use(requireAuth);

router.get(
  "/activity-events",
  asyncHandler(async (req, res) => {
    const studentId = await resolveStudentId(req);
    const limit = parseLimit(req.query.limit, 20, 100);
    res.json({ events: await getRecentActivityForStudent(studentId, limit) });
  })
);

router.post(
  "/activity-events",
  requireRole("student"),
  asyncHandler(async (req, res) => {
    const payload = createActivitySchema.parse(req.body);
    const event = await createActivityEvent({
      studentId: req.user!.id,
      ...payload
    });
    res.status(201).json({ event });
  })
);

export default router;
