export type Role = "student" | "mentor";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

export type DashboardSummary = {
  activeCourses: number;
  completedLessons: number;
  totalLessons: number;
  totalTimeMinutes: number;
  averageProgress: number;
};

export type LessonStatus = "not_started" | "in_progress" | "completed";

export type LessonProgress = {
  id: string;
  title: string;
  orderIndex: number;
  durationMinutes: number;
  status: LessonStatus;
  timeSpentMinutes: number;
  completedAt: string | null;
  lastActivityAt: string | null;
};

export type CourseProgress = {
  courseId: string;
  courseTitle: string;
  description: string;
  level: string;
  color: string;
  estimatedHours: number;
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  timeSpentMinutes: number;
  nextLesson?: {
    id: string;
    title: string;
  };
  lessons: LessonProgress[];
};

export type TimeSeriesPoint = {
  date: string;
  minutes: number;
  sessions: number;
};

export type DistributionPoint = {
  name: string;
  value: number;
  color: string;
};

export type ActivityItem = {
  id: string;
  eventType: string;
  courseId: string;
  courseTitle: string;
  lessonId: string | null;
  lessonTitle: string | null;
  timeSpentMinutes: number;
  metadata: Record<string, unknown>;
  occurredAt: string;
};

export type RecommendationItem = {
  id: string;
  title: string;
  reason: string;
  priority: "low" | "medium" | "high";
  courseId?: string | null;
  lessonId?: string | null;
  source: "saved" | "adaptive";
};

export type DashboardData = {
  user: PublicUser;
  summary: DashboardSummary;
  courses: CourseProgress[];
  timeSeries: TimeSeriesPoint[];
  completionStatus: DistributionPoint[];
  recentActivity: ActivityItem[];
  recommendations: RecommendationItem[];
};

export type CourseLessonsResponse = {
  course: {
    id: string;
    title: string;
    description: string;
    level: string;
    color: string;
    estimatedHours: number;
  };
  lessons: Array<LessonProgress & { content: string; courseId: string }>;
};

export type MentorStudent = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  summary: DashboardSummary;
  lastActivityAt: string | null;
  riskLevel: "low" | "medium" | "high";
  courses: Array<{
    courseId: string;
    courseTitle: string;
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
    color: string;
  }>;
};

export type MentorDashboardData = {
  summary: {
    totalStudents: number;
    averageProgress: number;
    totalTimeMinutes: number;
    completedLessons: number;
    atRiskStudents: number;
  };
  students: MentorStudent[];
};
