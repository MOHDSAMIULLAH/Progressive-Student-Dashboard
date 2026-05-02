"use client";

import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpenCheck,
  Clock3,
  Download,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UsersRound
} from "lucide-react";
import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { downloadProgressCsv, formatDate, formatMinutes, getDashboard, getMe } from "../lib/api";
import { clearSession, getStoredUser, getToken } from "../lib/auth";
import type { CourseProgress, DashboardData, PublicUser } from "../lib/types";

const statusLabel = {
  completed: "Completed",
  in_progress: "In progress",
  not_started: "Not started"
};

export default function DashboardClient() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();

    if (!token) {
      router.replace("/login");
      return;
    }

    if (storedUser?.role === "mentor") {
      router.replace("/mentor");
      return;
    }

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [me, data] = await Promise.all([getMe(), getDashboard()]);
        setUser(me.user);
        setDashboard(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, [router]);

  const strongestCourse = useMemo(() => {
    if (!dashboard?.courses.length) return null;
    return [...dashboard.courses].sort((a, b) => b.progressPercent - a.progressPercent)[0];
  }, [dashboard]);

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  const handleExport = async () => {
    setExporting(true);
    setExportError("");
    try {
      await downloadProgressCsv();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Could not export CSV.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !dashboard) {
    return (
      <main className="app-shell">
        <section className="empty-state">
          <h1>Dashboard unavailable</h1>
          <p>{error || "No dashboard data found."}</p>
          <button className="primary-button" onClick={() => router.replace("/login")} type="button">
            <LogOut size={18} aria-hidden />
            <span>Sign in again</span>
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup compact">
          <div className="brand-mark">
            <GraduationCap size={22} aria-hidden />
          </div>
          <div>
            <p className="eyebrow">Student dashboard</p>
            <h1>{dashboard.user.name}</h1>
          </div>
        </div>

        {exportError ? (
          <div className="export-error-banner" role="alert">
            <span>{exportError}</span>
            <button type="button" onClick={() => setExportError("")} aria-label="Dismiss">×</button>
          </div>
        ) : null}
        <nav className="topbar-actions" aria-label="Dashboard actions">
          {user?.role === "mentor" ? (
            <Link className="icon-button" href="/mentor" title="Mentor dashboard">
              <UsersRound size={18} aria-hidden />
            </Link>
          ) : null}
          <button className="icon-button" onClick={handleExport} title="Export progress CSV" type="button">
            <Download size={18} aria-hidden />
            <span className="sr-only">{exporting ? "Exporting" : "Export CSV"}</span>
          </button>
          <button className="icon-button" onClick={handleLogout} title="Sign out" type="button">
            <LogOut size={18} aria-hidden />
          </button>
        </nav>
      </header>

      <section className="metric-grid" aria-label="Progress summary">
        <Metric icon={BookOpenCheck} label="Completed lessons" value={`${dashboard.summary.completedLessons}/${dashboard.summary.totalLessons}`} />
        <Metric icon={Clock3} label="Time spent" value={formatMinutes(dashboard.summary.totalTimeMinutes)} />
        <Metric icon={LayoutDashboard} label="Average progress" value={`${dashboard.summary.averageProgress}%`} />
        <Metric icon={BarChart3} label="Active courses" value={dashboard.summary.activeCourses.toString()} />
      </section>

      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Time series</p>
              <h2>Study trend</h2>
            </div>
            <span className="badge">14 days</span>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboard.timeSeries} margin={{ top: 12, right: 8, bottom: 0, left: -24 }}>
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickFormatter={(value) => value.slice(5)} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`${value} minutes`, "Study time"]} />
                <Line type="monotone" dataKey="minutes" stroke="#2563eb" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Completion</p>
              <h2>Lesson status</h2>
            </div>
            <span className="badge">{strongestCourse ? strongestCourse.courseTitle : "No courses"}</span>
          </div>
          <div className="donut-layout">
            <div className="donut-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.completionStatus}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {dashboard.completionStatus.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="legend-list">
              {dashboard.completionStatus.map((entry) => (
                <div className="legend-row" key={entry.name}>
                  <span className="legend-dot" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                  <strong>{entry.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="two-column">
        <article className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Courses</p>
              <h2>Progress per course</h2>
            </div>
          </div>
          <div className="course-list">
            {dashboard.courses.map((course) => (
              <CourseCard course={course} key={course.courseId} />
            ))}
          </div>
        </article>

        <aside className="side-stack">
          <article className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Recommended</p>
                <h2>Next steps</h2>
              </div>
              <Sparkles size={20} color="#f59e0b" aria-hidden />
            </div>
            <div className="recommendation-list">
              {dashboard.recommendations.map((item) => (
                <div className="recommendation-item" key={item.id}>
                  <span className={`priority ${item.priority}`}>{item.priority}</span>
                  <h3>{item.title}</h3>
                  <p>{item.reason}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Activity</p>
                <h2>Recent events</h2>
              </div>
            </div>
            <div className="activity-list">
              {dashboard.recentActivity.map((event) => (
                <div className="activity-row" key={event.id}>
                  <div>
                    <strong>{event.lessonTitle ?? event.courseTitle}</strong>
                    <span>{statusFromEvent(event.eventType)}</span>
                  </div>
                  <time>{formatDate(event.occurredAt)}</time>
                </div>
              ))}
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
}

function Metric({
  icon: Icon,
  label,
  value
}: {
  icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
}) {
  return (
    <article className="metric-card">
      <Icon size={20} aria-hidden />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function CourseCard({ course }: { course: CourseProgress }) {
  return (
    <Link className="course-card" href={`/courses/${course.courseId}`}>
      <div className="course-card-top">
        <span className="course-color" style={{ backgroundColor: course.color }} />
        <div>
          <h3>{course.courseTitle}</h3>
          <p>{course.level}</p>
        </div>
        <strong>{course.progressPercent}%</strong>
      </div>
      <div className="progress-track" aria-label={`${course.courseTitle} progress`}>
        <span style={{ width: `${course.progressPercent}%`, backgroundColor: course.color }} />
      </div>
      <div className="course-meta">
        <span>
          {course.completedLessons}/{course.totalLessons} lessons
        </span>
        <span>{formatMinutes(course.timeSpentMinutes)}</span>
        <span>{course.nextLesson ? course.nextLesson.title : "Complete"}</span>
      </div>
    </Link>
  );
}

function statusFromEvent(eventType: string) {
  if (eventType === "lesson_completed") return statusLabel.completed;
  if (eventType === "lesson_started" || eventType === "study_session") return statusLabel.in_progress;
  return eventType.replaceAll("_", " ");
}

function DashboardSkeleton() {
  return (
    <main className="app-shell">
      <header className="topbar skeleton-row" />
      <section className="metric-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <article className="metric-card skeleton-block" key={index} />
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel skeleton-block tall" />
        <article className="panel skeleton-block tall" />
      </section>
    </main>
  );
}
