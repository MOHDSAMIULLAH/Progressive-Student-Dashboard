import { getToken } from "./auth";
import type { CourseLessonsResponse, DashboardData, MentorDashboardData, PublicUser } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type ApiOptions = RequestInit & {
  token?: string | null;
};

const makeUrl = (path: string) => `${API_URL}${path}`;

export const apiRequest = async <T>(path: string, options: ApiOptions = {}): Promise<T> => {
  const headers = new Headers(options.headers);
  const token = options.token ?? getToken();

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(makeUrl(path), {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    try {
      const payload = (await response.json()) as { message?: string };
      message = payload.message ?? message;
    } catch {
      // Keep the status-based message for non-JSON errors.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
};

export const login = (email: string, password: string) =>
  apiRequest<{ user: PublicUser; token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });

export const getMe = () => apiRequest<{ user: PublicUser }>("/api/auth/me");

export const getDashboard = (studentId?: string) => {
  const suffix = studentId ? `?studentId=${encodeURIComponent(studentId)}` : "";
  return apiRequest<DashboardData>(`/api/analytics/dashboard${suffix}`);
};

export const getMentorDashboard = () => apiRequest<MentorDashboardData>("/api/mentor/dashboard");

export const getCourseLessons = (courseId: string) => apiRequest<CourseLessonsResponse>(`/api/courses/${courseId}/lessons`);

export const createActivityEvent = (input: {
  courseId: string;
  lessonId?: string;
  eventType: "lesson_started" | "lesson_completed" | "quiz_attempted" | "study_session" | "recommendation_viewed";
  timeSpentMinutes?: number;
  metadata?: Record<string, unknown>;
}) =>
  apiRequest<{ event: unknown }>("/api/activity-events", {
    method: "POST",
    body: JSON.stringify(input)
  });

export const downloadProgressCsv = async (studentId?: string) => {
  const token = getToken();
  const suffix = studentId ? `?studentId=${encodeURIComponent(studentId)}` : "";
  const response = await fetch(makeUrl(`/api/export/progress.csv${suffix}`), {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined
  });

  if (!response.ok) {
    throw new Error("Could not export progress CSV.");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-progress.csv";
  link.click();
  window.URL.revokeObjectURL(url);
};

export const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining === 0 ? `${hours}h` : `${hours}h ${remaining}m`;
};

export const formatDate = (value: string | null) => {
  if (!value) return "No activity";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(new Date(value));
};
