import { describe, expect, it } from "vitest";
import { buildDailyTimeSeries, getCompletionStatusForCourses, getDashboardSummary } from "../src/services/analytics.js";

describe("analytics helpers", () => {
  it("fills missing days and aggregates study minutes", () => {
    const series = buildDailyTimeSeries(
      [
        { occurredAt: "2026-05-01T10:00:00.000Z", timeSpentMinutes: 30 },
        { occurredAt: "2026-05-01T15:00:00.000Z", timeSpentMinutes: 15 },
        { occurredAt: "2026-05-02T08:00:00.000Z", timeSpentMinutes: 20 }
      ],
      3,
      new Date("2026-05-02T12:00:00.000Z")
    );

    expect(series).toEqual([
      { date: "2026-04-30", minutes: 0, sessions: 0 },
      { date: "2026-05-01", minutes: 45, sessions: 2 },
      { date: "2026-05-02", minutes: 20, sessions: 1 }
    ]);
  });

  it("summarizes dashboard course progress", () => {
    const summary = getDashboardSummary([
      {
        courseId: "course-1",
        courseTitle: "Algebra",
        description: "Core algebra",
        level: "Grade 9",
        color: "#2563eb",
        estimatedHours: 10,
        completedLessons: 3,
        totalLessons: 4,
        progressPercent: 75,
        timeSpentMinutes: 120,
        lessons: []
      },
      {
        courseId: "course-2",
        courseTitle: "Writing",
        description: "Scientific writing",
        level: "Grade 10",
        color: "#16a34a",
        estimatedHours: 8,
        completedLessons: 1,
        totalLessons: 4,
        progressPercent: 25,
        timeSpentMinutes: 50,
        lessons: []
      }
    ]);

    expect(summary).toEqual({
      activeCourses: 2,
      completedLessons: 4,
      totalLessons: 8,
      totalTimeMinutes: 170,
      averageProgress: 50
    });
  });

  it("counts lesson completion status for donut chart data", () => {
    const distribution = getCompletionStatusForCourses([
      {
        courseId: "course-1",
        courseTitle: "Algebra",
        description: "Core algebra",
        level: "Grade 9",
        color: "#2563eb",
        estimatedHours: 10,
        completedLessons: 1,
        totalLessons: 3,
        progressPercent: 33,
        timeSpentMinutes: 60,
        lessons: [
          {
            id: "lesson-1",
            title: "Variables",
            orderIndex: 1,
            durationMinutes: 30,
            status: "completed",
            timeSpentMinutes: 30,
            completedAt: null,
            lastActivityAt: null
          },
          {
            id: "lesson-2",
            title: "Equations",
            orderIndex: 2,
            durationMinutes: 30,
            status: "in_progress",
            timeSpentMinutes: 30,
            completedAt: null,
            lastActivityAt: null
          },
          {
            id: "lesson-3",
            title: "Graphs",
            orderIndex: 3,
            durationMinutes: 30,
            status: "not_started",
            timeSpentMinutes: 0,
            completedAt: null,
            lastActivityAt: null
          }
        ]
      }
    ]);

    expect(distribution.map((item) => item.value)).toEqual([1, 1, 1]);
  });
});
