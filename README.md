# Progressive Student Dashboard

Full-stack student progress dashboard built with Next.js, Express, Neon Postgres, Drizzle ORM, and JWT authentication.

## Features

- Email/password authentication with JWT access tokens
- Student and mentor roles
- Student dashboard with completed lessons, total time, per-course progress, trend chart, and completion donut
- Mentor dashboard with assigned students, risk flags, progress comparison, and student drill-down
- Backend APIs for auth, aggregates, time-series data, lesson details, activity events, recommendations, and CSV export
- Drizzle schema and seeded Neon/Postgres sample data
- Focused tests for analytics and adaptive recommendations

## Project Structure

```txt
apps/
  api/     Express API, Drizzle schema, seed script, tests
  web/     Next.js app router frontend
docs/
  API.md
  screenshots/
```

## Setup

1. Install dependencies.

```bash
npm install
```

2. Create environment files.

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.local.example apps/web/.env.local
```

3. Add your Neon Postgres connection string to `apps/api/.env`.

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DB?sslmode=require"
JWT_SECRET="replace-this-with-a-long-random-string"
```

4. Push the Drizzle schema and seed sample data.

```bash
npm run db:push
npm run db:seed
```

The seed script resets the app tables and creates demo accounts.

```txt
Student: student@progress.local / password123
Mentor:  mentor@progress.local / password123
```

5. Start both apps.

```bash
npm run dev
```

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Health check: `http://localhost:4000/health`

## Scripts

```bash
npm run dev          # Run API and web together
npm run build        # Build both apps
npm run typecheck    # Type-check both apps
npm run test         # Run API tests
npm run db:push      # Push Drizzle schema to Neon/Postgres
npm run db:seed      # Seed sample users, courses, lessons, progress, events
```

## Documentation

- API documentation: [docs/API.md](docs/API.md)
- Screenshot artifacts:
  - [Student dashboard](docs/screenshots/student-dashboard.svg)
  - [Mentor dashboard](docs/screenshots/mentor-dashboard.svg)
