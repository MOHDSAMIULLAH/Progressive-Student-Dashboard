import { describe, expect, it } from "vitest";
import { buildAdaptiveRecommendations } from "../src/services/recommendations.js";

describe("adaptive recommendations", () => {
  it("prioritizes early low-progress courses", () => {
    const [recommendation] = buildAdaptiveRecommendations([
      {
        courseId: "course-1",
        courseTitle: "Intro to Python",
        progressPercent: 25,
        completedLessons: 1,
        totalLessons: 4,
        timeSpentMinutes: 40,
        nextLesson: {
          id: "lesson-2",
          title: "Control flow"
        }
      }
    ]);

    expect(recommendation).toMatchObject({
      priority: "high",
      lessonId: "lesson-2"
    });
  });

  it("skips completed courses", () => {
    const recommendations = buildAdaptiveRecommendations([
      {
        courseId: "course-1",
        courseTitle: "Algebra",
        progressPercent: 100,
        completedLessons: 4,
        totalLessons: 4,
        timeSpentMinutes: 180
      }
    ]);

    expect(recommendations).toHaveLength(0);
  });
});
