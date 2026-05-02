# API Documentation

Base URL: `http://localhost:4000`

Authenticated routes require:

```txt
Authorization: Bearer <jwt-token>
```

## Auth

### POST `/api/auth/register`

Creates a student or mentor account.

```json
{
  "name": "Ava Student",
  "email": "ava@example.com",
  "password": "password123",
  "role": "student"
}
```

### POST `/api/auth/login`

Returns the JWT token and public user.

```json
{
  "email": "student@progress.local",
  "password": "password123"
}
```

### GET `/api/auth/me`

Returns the current authenticated user.

## Analytics

### GET `/api/analytics/dashboard`

Student route for complete dashboard data. Mentors can pass `?studentId=<uuid>` for an assigned student.

Response includes:

- `summary`: completed lessons, total lessons, total time, average progress
- `courses`: per-course lesson progress
- `timeSeries`: daily study minutes
- `completionStatus`: donut chart distribution
- `recentActivity`: latest activity events
- `recommendations`: saved and adaptive next steps

### GET `/api/analytics/summary`

Returns aggregate totals for the selected student.

### GET `/api/analytics/time-series?days=14`

Returns daily study minutes and session counts.

### GET `/api/analytics/course-progress`

Returns progress and lesson details grouped by course.

### GET `/api/analytics/completion-status`

Returns lesson counts by `Completed`, `In progress`, and `Not started`.

### GET `/api/analytics/recommendations`

Returns saved recommendations plus adaptive recommendations generated from course progress.

## Lessons

### GET `/api/courses/:courseId/lessons`

Returns course details and lessons with the authenticated student's progress.

### GET `/api/lessons/:lessonId`

Returns a single lesson with progress.

## Activity Events

### GET `/api/activity-events?limit=20`

Returns recent activity events for the current student. Mentors can pass `studentId`.

### POST `/api/activity-events`

Student-only route. Creates an event and updates lesson progress.

```json
{
  "courseId": "uuid",
  "lessonId": "uuid",
  "eventType": "lesson_completed",
  "timeSpentMinutes": 30,
  "metadata": {
    "score": 91
  }
}
```

Allowed event types:

- `lesson_started`
- `lesson_completed`
- `quiz_attempted`
- `study_session`
- `recommendation_viewed`

## Mentor

### GET `/api/mentor/dashboard`

Mentor-only route. Returns assigned students, aggregate progress, risk flags, and course breakdowns.

### GET `/api/mentor/students`

Mentor-only route. Returns assigned student profiles.

## Export

### GET `/api/export/progress.csv`

Returns CSV progress export for the current student. Mentors can pass `?studentId=<uuid>`.
