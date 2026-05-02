import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import activityRouter from "./routes/activity.js";
import analyticsRouter from "./routes/analytics.js";
import authRouter from "./routes/auth.js";
import exportRouter from "./routes/export.js";
import lessonsRouter from "./routes/lessons.js";
import mentorRouter from "./routes/mentor.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: [env.webUrl, "http://localhost:3000", "http://127.0.0.1:3000"],
      credentials: false
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "progressive-student-dashboard-api" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api", activityRouter);
  app.use("/api", lessonsRouter);
  app.use("/api", mentorRouter);
  app.use("/api", exportRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
