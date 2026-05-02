"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, LogOut, Play, RotateCcw } from "lucide-react";
import { createActivityEvent, formatMinutes, getCourseLessons } from "../lib/api";
import { clearSession, getToken } from "../lib/auth";
import type { CourseLessonsResponse } from "../lib/types";

export default function CourseDetailClient({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [data, setData] = useState<CourseLessonsResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingLessonId, setSavingLessonId] = useState<string | null>(null);

  const loadCourse = async () => {
    setLoading(true);
    setError("");

    try {
      setData(await getCourseLessons(courseId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load course.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }

    void loadCourse();
  }, [courseId, router]);

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  const recordActivity = async (
    lessonId: string,
    eventType: "lesson_started" | "lesson_completed" | "study_session",
    timeSpentMinutes: number
  ) => {
    setSavingLessonId(lessonId);
    setError("");

    try {
      await createActivityEvent({
        courseId,
        lessonId,
        eventType,
        timeSpentMinutes
      });
      await loadCourse();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update lesson.");
    } finally {
      setSavingLessonId(null);
    }
  };

  if (loading) {
    return (
      <main className="app-shell">
        <header className="topbar skeleton-row" />
        <article className="panel skeleton-block tall" />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="app-shell">
        <section className="empty-state">
          <h1>Course unavailable</h1>
          <p>{error || "No course data found."}</p>
          <button className="primary-button" onClick={() => router.push("/dashboard")} type="button">
            <ArrowLeft size={18} aria-hidden />
            <span>Back to dashboard</span>
          </button>
        </section>
      </main>
    );
  }

  const completedLessons = data.lessons.filter((lesson) => lesson.status === "completed").length;
  const progressPercent = Math.round((completedLessons / Math.max(data.lessons.length, 1)) * 100);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup compact">
          <button className="icon-button" onClick={() => router.push("/dashboard")} title="Back to dashboard" type="button">
            <ArrowLeft size={18} aria-hidden />
          </button>
          <div>
            <p className="eyebrow">{data.course.level}</p>
            <h1>{data.course.title}</h1>
          </div>
        </div>
        <button className="icon-button" onClick={handleLogout} title="Sign out" type="button">
          <LogOut size={18} aria-hidden />
        </button>
      </header>

      <section className="course-overview">
        <article className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Course detail</p>
              <h2>{progressPercent}% complete</h2>
            </div>
            <span className="badge">{formatMinutes(data.lessons.reduce((sum, lesson) => sum + lesson.timeSpentMinutes, 0))}</span>
          </div>
          <p className="course-description">{data.course.description}</p>
          <div className="progress-track large">
            <span style={{ width: `${progressPercent}%`, backgroundColor: data.course.color }} />
          </div>
        </article>
      </section>

      <section className="lesson-list">
        {data.lessons.map((lesson) => {
          const saving = savingLessonId === lesson.id;
          return (
            <article className="lesson-card" key={lesson.id}>
              <div className="lesson-status">
                {lesson.status === "completed" ? <CheckCircle2 size={22} /> : lesson.status === "in_progress" ? <RotateCcw size={22} /> : <Clock3 size={22} />}
              </div>
              <div className="lesson-body">
                <div className="lesson-heading">
                  <div>
                    <p className="eyebrow">Lesson {lesson.orderIndex}</p>
                    <h2>{lesson.title}</h2>
                  </div>
                  <span className={`lesson-pill ${lesson.status}`}>{lesson.status.replaceAll("_", " ")}</span>
                </div>
                <p>{lesson.content}</p>
                <div className="lesson-meta">
                  <span>{formatMinutes(lesson.durationMinutes)} planned</span>
                  <span>{formatMinutes(lesson.timeSpentMinutes)} logged</span>
                </div>
                <div className="lesson-actions">
                  <button
                    className="ghost-button"
                    disabled={saving || lesson.status === "completed"}
                    onClick={() => void recordActivity(lesson.id, "lesson_started", 15)}
                    type="button"
                  >
                    <Play size={16} aria-hidden />
                    <span>{lesson.status === "not_started" ? "Start" : "Add time"}</span>
                  </button>
                  <button
                    className="primary-button compact-button"
                    disabled={saving || lesson.status === "completed"}
                    onClick={() => void recordActivity(lesson.id, "lesson_completed", Math.max(lesson.durationMinutes - lesson.timeSpentMinutes, 10))}
                    type="button"
                  >
                    <CheckCircle2 size={16} aria-hidden />
                    <span>Complete</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
