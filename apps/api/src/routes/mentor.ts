import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getMentorDashboard, getMentorStudents } from "../services/mentor.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get(
  "/mentor/dashboard",
  requireAuth,
  requireRole("mentor"),
  asyncHandler(async (req, res) => {
    res.json(await getMentorDashboard(req.user!.id));
  })
);

router.get(
  "/mentor/students",
  requireAuth,
  requireRole("mentor"),
  asyncHandler(async (req, res) => {
    res.json({ students: await getMentorStudents(req.user!.id) });
  })
);

export default router;
