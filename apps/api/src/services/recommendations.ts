export type CourseRecommendationInput = {
  courseId: string;
  courseTitle: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  timeSpentMinutes: number;
  nextLesson?: {
    id: string;
    title: string;
  };
};

export type AdaptiveRecommendation = {
  id: string;
  title: string;
  reason: string;
  priority: "low" | "medium" | "high";
  courseId?: string;
  lessonId?: string;
  source: "adaptive";
};

export const buildAdaptiveRecommendations = (courses: CourseRecommendationInput[]): AdaptiveRecommendation[] => {
  const recommendations: AdaptiveRecommendation[] = [];

  for (const course of courses) {
    if (course.totalLessons === 0 || course.progressPercent >= 100) {
      continue;
    }

    if (course.progressPercent < 35 && course.nextLesson) {
      recommendations.push({
        id: `adaptive-${course.courseId}-restart`,
        title: `Resume ${course.nextLesson.title}`,
        reason: `${course.courseTitle} is still early in progress. A focused session on the next lesson will build momentum.`,
        priority: "high",
        courseId: course.courseId,
        lessonId: course.nextLesson.id,
        source: "adaptive"
      });
      continue;
    }

    if (course.progressPercent >= 75 && course.nextLesson) {
      recommendations.push({
        id: `adaptive-${course.courseId}-finish`,
        title: `Finish the final ${course.totalLessons - course.completedLessons} lesson(s)`,
        reason: `${course.courseTitle} is close to completion. Finishing now improves weekly progress and confidence.`,
        priority: "medium",
        courseId: course.courseId,
        lessonId: course.nextLesson.id,
        source: "adaptive"
      });
      continue;
    }

    if (course.nextLesson) {
      recommendations.push({
        id: `adaptive-${course.courseId}-continue`,
        title: `Continue with ${course.nextLesson.title}`,
        reason: `${course.courseTitle} has steady progress. The next lesson is the best low-friction step.`,
        priority: "medium",
        courseId: course.courseId,
        lessonId: course.nextLesson.id,
        source: "adaptive"
      });
    }
  }

  return recommendations
    .sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority])
    .slice(0, 4);
};

const priorityRank = {
  low: 1,
  medium: 2,
  high: 3
};
