"use client";

import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  GraduationCap,
  LineChart as LineChartIcon,
  LogOut,
  ShieldCheck,
  UsersRound
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { downloadProgressCsv, formatDate, formatMinutes, getDashboard, getMentorDashboard, getMe } from "../lib/api";
import { clearSession, getStoredUser, getToken } from "../lib/auth";
import type { DashboardData, MentorDashboardData, MentorStudent } from "../lib/types";

export default function MentorDashboard() {
  const router = useRouter();
  const [data, setData] = useState<MentorDashboardData | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentDashboard, setStudentDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();

    if (!token) {
      router.replace("/login");
      return;
    }

    if (storedUser?.role === "student") {
      router.replace("/dashboard");
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [me, mentorDashboard] = await Promise.all([getMe(), getMentorDashboard()]);
        if (me.user.role !== "mentor") {
          router.replace("/dashboard");
          return;
        }
        setData(mentorDashboard);
        setSelectedStudentId(mentorDashboard.students[0]?.id ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load mentor dashboard.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [router]);

  useEffect(() => {
    if (!selectedStudentId) {
      setStudentDashboard(null);
      return;
    }

    const loadStudent = async () => {
      try {
        setStudentDashboard(await getDashboard(selectedStudentId));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load student detail.");
      }
    };

    void loadStudent();
  }, [selectedStudentId]);

  const selectedStudent = useMemo(
    () => data?.students.find((student) => student.id === selectedStudentId) ?? null,
    [data, selectedStudentId]
  );

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  if (loading) {
    return (
      <main className="app-shell">
        <header className="topbar skeleton-row" />
        <section className="metric-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <article className="metric-card skeleton-block" key={index} />
          ))}
        </section>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="app-shell">
        <section className="empty-state">
          <h1>Mentor dashboard unavailable</h1>
          <p>{error || "No mentor data found."}</p>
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
          <div className="brand-mark mentor">
            <ShieldCheck size={22} aria-hidden />
          </div>
          <div>
            <p className="eyebrow">Mentor dashboard</p>
            <h1>Student progress overview</h1>
          </div>
        </div>

        <nav className="topbar-actions" aria-label="Mentor actions">
          <Link className="icon-button" href="/dashboard" title="Student dashboard">
            <GraduationCap size={18} aria-hidden />
          </Link>
          <button className="icon-button" onClick={handleLogout} title="Sign out" type="button">
            <LogOut size={18} aria-hidden />
          </button>
        </nav>
      </header>

      <section className="metric-grid" aria-label="Mentor summary">
        <Metric icon={UsersRound} label="Students" value={data.summary.totalStudents.toString()} />
        <Metric icon={LineChartIcon} label="Average progress" value={`${data.summary.averageProgress}%`} />
        <Metric icon={GraduationCap} label="Completed lessons" value={data.summary.completedLessons.toString()} />
        <Metric icon={ShieldCheck} label="Needs support" value={data.summary.atRiskStudents.toString()} />
      </section>

      <section className="mentor-layout">
        <article className="panel student-roster">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Roster</p>
              <h2>Assigned students</h2>
            </div>
          </div>
          <div className="student-list">
            {data.students.map((student) => (
              <button
                className={`student-row ${student.id === selectedStudentId ? "active" : ""}`}
                key={student.id}
                onClick={() => setSelectedStudentId(student.id)}
                type="button"
              >
                <div>
                  <strong>{student.name}</strong>
                  <span>{student.email}</span>
                </div>
                <div className="student-row-meta">
                  <span className={`risk-pill ${student.riskLevel}`}>{student.riskLevel}</span>
                  <strong>{student.summary.averageProgress}%</strong>
                </div>
              </button>
            ))}
          </div>
        </article>

        <article className="panel mentor-detail">
          {selectedStudent ? (
            <>
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Student detail</p>
                  <h2>{selectedStudent.name}</h2>
                </div>
                <button
                  className="icon-button"
                  onClick={() => void downloadProgressCsv(selectedStudent.id)}
                  title="Export selected student CSV"
                  type="button"
                >
                  <Download size={18} aria-hidden />
                </button>
              </div>

              <div className="student-detail-grid">
                <MiniStat label="Last active" value={formatDate(selectedStudent.lastActivityAt)} />
                <MiniStat label="Study time" value={formatMinutes(selectedStudent.summary.totalTimeMinutes)} />
                <MiniStat label="Courses" value={selectedStudent.summary.activeCourses.toString()} />
              </div>

              <div className="chart-box compact-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={selectedStudent.courses} margin={{ top: 8, right: 12, bottom: 0, left: -24 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="courseTitle" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value) => [`${value}%`, "Progress"]} />
                    <Bar dataKey="progressPercent" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {studentDashboard ? (
                <div className="recommendation-list compact-list">
                  {studentDashboard.recommendations.slice(0, 3).map((recommendation) => (
                    <div className="recommendation-item" key={recommendation.id}>
                      <span className={`priority ${recommendation.priority}`}>{recommendation.priority}</span>
                      <h3>{recommendation.title}</h3>
                      <p>{recommendation.reason}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-inline">
              <ArrowLeft size={20} aria-hidden />
              <span>Select a student</span>
            </div>
          )}
        </article>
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

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="mini-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
