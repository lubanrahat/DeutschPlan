# DeutschPlan

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/deutschplan-logo-dark.png" />
  <img src="public/brand/deutschplan-logo-light.png" alt="DeutschPlan" width="360" />
</picture>

A premium, full-stack German-learning planner for A1 → C1. Roadmap, daily
planning, tasks, FSRS flashcards, grammar drills, study timer, analytics and a
resource library — all backed by PostgreSQL and computed from your real records.

![Stack](https://img.shields.io/badge/Next.js-16.5-black) ![React](https://img.shields.io/badge/React-19.3-149eca) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B-336791) ![TanStack](https://img.shields.io/badge/TanStack-Query%20%7C%20Form%20%7C%20Table-ff4154) ![Tests](https://img.shields.io/badge/tests-vitest-6e9f18)

---

## What it does

| Area | Behaviour |
| --- | --- |
| **Roadmap** | Five CEFR levels, modules and lessons. Start a lesson, mark progress, or convert any lesson into a scheduled task. |
| **Planner** | Monday-first week board, per-day focus goals, quick-add tasks, completion toggles. |
| **Tasks** | Full CRUD, filters, sorting, pagination, duplicate, complete/reopen, overdue tracking. |
| **Vocabulary** | CRUD, CSV import/export, level/topic/status filters, due counts. |
| **Flashcards** | FSRS v6 scheduling (`ts-fsrs`), four-grade review, live interval preview, session summary. |
| **Grammar** | Topic library with explanations, examples, per-user progress and generated practice tasks. |
| **Practice** | Listening / speaking / reading / writing prompts matched to your level, plus a real DB-backed timer. |
| **Calendar** | Month grid of scheduled tasks and completed study minutes. |
| **Analytics** | Streaks, daily/weekly/monthly charts, category split, mastery estimate, vocabulary growth, 91-day heatmap — recomputed on every request. |
| **Resources** | Books, courses, videos, podcasts, PDFs and notes with bookmark/complete state. |
| **Settings** | Profile, level, goal, timezone, language, theme, reminders, focus lengths, password change. |
| **Auth** | Better Auth email/password, verification + reset links, optional Google/GitHub OAuth. |

Every user-scoped query is filtered by the **server session**, never by a
client-supplied user id.

---

## Stack

- **Framework** — Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9
- **Data** — PostgreSQL via `pg` + Drizzle ORM (`drizzle-kit` migrations)
- **Auth** — Better Auth 1.7 with the Drizzle adapter
- **Server state** — TanStack Query 5 (+ devtools)
- **Forms & validation** — TanStack Form + Zod 4
- **Tables** — TanStack Table 9
- **UI** — Tailwind CSS 4, Radix primitives, Lucide, Framer Motion, Recharts, Sonner
- **Scheduling** — `ts-fsrs` 6 (Free Spaced Repetition Scheduler)
- **Tests** — Vitest

---

## Quick start

### 1. Requirements

- Node.js 22+
- pnpm 12+
- PostgreSQL 16+ (local, Docker, or hosted such as Neon)

### 2. Install

```bash
pnpm install
cp .env.example .env
```

Fill in `DATABASE_URL` and generate the auth secret:

```bash
openssl rand -base64 32
```

### 3. Start PostgreSQL

With Docker:

```bash
docker compose up -d db
```

Or use your own instance and set `DATABASE_URL` accordingly.

### 4. Migrate and seed

```bash
pnpm db:migrate
pnpm db:seed
```

`db:seed` is idempotent. It creates the demo account, CEFR levels, A1–C1
grammar topics, realistic A1 vocabulary, example tasks, sessions, goals and
resources.

### 5. Run

```bash
pnpm dev
```

Open <http://localhost:3000>.

### Demo account

```
Email:    demo@deutschplan.app
Password: DeutschPlan123!
```

Email verification is intentionally **not enforced** for the demo, but
verification emails are still generated. Without `RESEND_API_KEY`, links are
printed to the server console.

---

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest suite |
| `pnpm db:generate` | Generate a migration from schema changes |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:push` | Push schema without a migration (prototyping) |
| `pnpm db:studio` | Drizzle Studio |
| `pnpm db:seed` | Seed demo data |

---

## Project layout

```
src/
├── app/
│   ├── (app)/              # Authenticated shell: dashboard, planner, …
│   ├── api/auth/[...all]/  # Better Auth handler
│   ├── api/v1/             # REST API (see docs/api.md)
│   ├── login, register, forgot-password, reset-password, verify-email
│   └── layout.tsx, page.tsx, globals.css
├── components/             # Feature UI + primitives, charts, shell, timer
├── db/                     # Drizzle client + schema
├── lib/
│   ├── fsrs.ts             # Pure, UI-independent FSRS scheduler
│   ├── api.ts              # Response envelope, errors, auth guard
│   ├── validation/         # Zod schemas shared by API and forms
│   └── auth*.ts, email.ts, utils.ts, constants.ts, fetcher.ts
├── server/services/        # Business logic, ownership checks, analytics
└── proxy.ts                # Cookie-only redirect for protected routes
drizzle/
├── 0000_*.sql, 0001_*.sql  # Migrations
└── seed.ts                 # Idempotent seed
```

---

## How scheduling works

FSRS state lives on each vocabulary row (`fsrs_due`, `fsrs_stability`,
`fsrs_difficulty`, `fsrs_state`, …). `src/lib/fsrs.ts` wraps `ts-fsrs` behind a
small, framework-free API:

- `createNewFsrsState(now)` — initial state for a new word
- `scheduleVocabularyReview(card, grade, now)` — next state after a review
- `previewVocabularyReview(card, now)` — intervals for all four grades
- `retentionRate(reviews, successes)` — accuracy helper

The review endpoint persists the returned state inside a transaction and writes
an audit row to `vocabulary_reviews`. The flashcard UI never computes
scheduling itself; it renders what the API returns.

---

## Authorization model

1. `src/proxy.ts` performs a cheap cookie-only redirect so unauthenticated
   visitors do not render the app shell.
2. Every server page calls `requireSession()`.
3. Every API handler calls `getApiUser()` / `requireApiSession()`.
4. Every service query filters by `userId` and returns `404`/`403` when a record
   belongs to someone else — client ids are never trusted.

---

## Docker

The compose file starts PostgreSQL and the app. The database publishes port
`5432`, so migrations and seeding run from the host:

```bash
BETTER_AUTH_SECRET="$(openssl rand -base64 32)" docker compose up -d --build
DATABASE_URL="postgres://deutschplan:deutschplan@localhost:5432/deutschplan?sslmode=disable" pnpm db:migrate
DATABASE_URL="postgres://deutschplan:deutschplan@localhost:5432/deutschplan?sslmode=disable" pnpm db:seed
```

The runtime image serves the production Next.js build (`pnpm start`) as a
non-root user. Migrations are deliberately not baked into startup; apply them in
your deploy pipeline or with the commands above.

---

## Testing

```bash
pnpm test        # unit tests: FSRS, validation, API envelope, date helpers
pnpm typecheck
pnpm lint
pnpm build
```

Tests use a placeholder `DATABASE_URL` and never connect to a real database.

---

## Documentation

- **[API reference](docs/api.md)** — every `/api/v1` route, payloads and errors.
- **[Brand guide](public/brand/README.md)** — logo files, colours and usage rules.

## Brand

The mark is a speech bubble with an A1 → C1 route climbing to an amber arrow.
Source SVGs, raster lockups and platform icons live in
[`public/brand`](public/brand); the in-app lockup is
[`src/components/brand.tsx`](src/components/brand.tsx).

## Notes

- OAuth buttons only appear when both the provider id and secret are set.
- Signing in with an OAuth provider whose email matches an existing local account
  links the two only after the local account's email is verified. If you see
  `account_not_linked`, sign in with your password and complete verification
  first; the login page now explains this instead of showing a raw error page.
- `RESEND_API_KEY` is optional; without it, verification and reset links are
  logged to the server console.
- Dark/light/system themes use `next-themes` with a `.dark` class on `<html>`.
