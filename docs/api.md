# DeutschPlan API

All endpoints live under `/api/v1` and return JSON. Authentication is handled by
Better Auth (session cookie). There is no client-supplied user id anywhere: the
server derives the user from the session and scopes every query to it.

- **Auth routes:** `/api/auth/*` (Better Auth: sign-up, sign-in, verify email,
  reset password, OAuth callbacks).
- **Base URL (local):** `http://localhost:3000`
- **Content type:** `application/json` except where noted.

---

## Response envelope

Success:

```json
{
  "data": { "...": "..." }
}
```

Paginated success also includes metadata:

```json
{
  "data": [],
  "error": null,
  "meta": { "page": 1, "pageSize": 50, "total": 128, "totalPages": 3 }
}
```

Failure:

```json
{
  "data": null,
  "error": {
    "message": "Please sign in to continue.",
    "code": "UNAUTHORIZED",
    "details": null
  }
}
```

Common status codes:

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `INVALID_JSON` / `REQUEST_FAILED` | Malformed body or bad request |
| 401 | `UNAUTHORIZED` | Missing or expired session |
| 403 | `FORBIDDEN` | Record belongs to another user |
| 404 | `*_NOT_FOUND` | Record does not exist (or is not yours) |
| 422 | `VALIDATION_ERROR` | Zod validation failed; `details.issues[]` lists field paths |
| 500 | `INTERNAL_ERROR` | Unexpected server error |
| 503 | `SERVICE_UNAVAILABLE` | Health check could not reach Postgres |

Curl example with cookies:

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@deutschplan.app","password":"DeutschPlan123!"}'

curl -b cookies.txt http://localhost:3000/api/v1/dashboard
```

---

## Health

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Public. Returns `{ status, database, timestamp }`. |

---

## Dashboard & analytics

| Method | Path | Query | Returns |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dashboard` | — | Today's tasks, due words, streak, weekly minutes, roadmap position. |
| `GET` | `/api/v1/analytics` | `range` (7–365, default 30) | Totals, streak, per-level progress, daily series, weekly/monthly series, category split, heatmap, vocabulary growth, retention. |

All analytics values are derived from PostgreSQL on each request.

---

## Tasks

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/tasks` | Filter/sort/paginate (see below). |
| `POST` | `/api/v1/tasks` | Create a task. |
| `GET` | `/api/v1/tasks/:id` | Fetch one task. |
| `PATCH` | `/api/v1/tasks/:id` | Partial update. |
| `DELETE` | `/api/v1/tasks/:id` | Soft delete. |
| `POST` | `/api/v1/tasks/:id/complete` | Body `{ "minutesSpent": 25 }` (optional). Records completion, updates goals/streak. |
| `POST` | `/api/v1/tasks/:id/duplicate` | Copy a task as `not_started`. |
| `GET` | `/api/v1/tasks/stats` | Counts by status, overdue, today, minutes. |

**Task query parameters**

`status` (`not_started|in_progress|completed|skipped`), `priority`
(`low|medium|high|urgent`), `level` (`A1…C1`), `category`, `search`,
`from`/`to` (`YYYY-MM-DD`), `overdue` (`true|false`), `sort`
(`createdAt|scheduledDate|deadline|priority|title`), `order` (`asc|desc`),
`page` (≥1), `pageSize` (1–100).

**Create body**

```json
{
  "title": "Review 20 flashcards",
  "description": null,
  "category": "vocabulary",
  "level": "A1",
  "priority": "medium",
  "status": "not_started",
  "estimatedMinutes": 20,
  "scheduledDate": "2026-12-05",
  "deadline": null,
  "notes": null,
  "lessonId": null,
  "grammarTopicId": null,
  "vocabularyId": null,
  "recurrence": null
}
```

Only `title` is required; defaults fill the rest. `PATCH` also accepts
`actualMinutes` and `completedAt`.

---

## Vocabulary & flashcards

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/vocabulary` | Filter/sort/paginate. |
| `POST` | `/api/v1/vocabulary` | Create a word. |
| `GET` | `/api/v1/vocabulary/:id` | Fetch one word. |
| `PATCH` | `/api/v1/vocabulary/:id` | Partial update. |
| `DELETE` | `/api/v1/vocabulary/:id` | Soft delete. |
| `POST` | `/api/v1/vocabulary/:id/review` | Schedule with FSRS. |
| `POST` | `/api/v1/vocabulary/import` | `{ "rows": [{ "german": "...", "english": "..." }] }`, max 2000. |
| `GET` | `/api/v1/vocabulary/export` | CSV download (`text/csv`). |
| `GET` | `/api/v1/flashcards/queue` | `limit` (1–100, default 30). Due cards with FSRS preview. |
| `GET` | `/api/v1/flashcards/stats` | Due today, new, learning, mastered, retention. |

**Vocabulary query parameters**

`search`, `level`, `topic`, `wordType`, `status`
(`new|learning|reviewing|mastered`), `due` (`true|false`), `sort`
(`createdAt|german|nextReviewAt`), `order`, `page`, `pageSize`.

**Create body**

```json
{
  "german": "die Wohnung",
  "english": "the flat",
  "bengali": "ফ্ল্যাট",
  "article": "die",
  "plural": "die Wohnungen",
  "wordType": "noun",
  "exampleDe": "Die Wohnung ist klein.",
  "exampleEn": "The flat is small.",
  "pronunciation": "ˈvoːnʊŋ",
  "audioUrl": null,
  "level": "A1",
  "topic": "Home",
  "difficulty": 2,
  "status": "new",
  "deckId": null
}
```

**Review body**

```json
{ "rating": "good", "durationMs": 4200, "reviewedAt": "2026-12-05T10:00:00.000Z" }
```

`rating` is one of `again`, `hard`, `good`, `easy`. The response includes the
next interval, new stability/difficulty and the updated card.

---

## Grammar

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/grammar` | Optional `level`. Includes per-user progress. |
| `GET` | `/api/v1/grammar/:slug` | Topic with explanation, examples and related vocabulary. |
| `PATCH` | `/api/v1/grammar/:slug/progress` | Update status/mastery/exercise counters. |
| `POST` | `/api/v1/grammar/:slug/tasks` | Generate a practice task from the topic. |

**Progress body**

```json
{
  "status": "learning",
  "mastery": 40,
  "exercisesCompleted": 5,
  "exercisesCorrect": 4,
  "markCompleted": false
}
```

---

## Roadmap

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/roadmap` | Levels → modules → lessons with per-user progress. |
| `PATCH` | `/api/v1/roadmap/lessons/:id/progress` | `{ "status": "in_progress" \| "completed", "mastery": 0–100 }`. |
| `POST` | `/api/v1/roadmap/lessons/:id/task` | Create a task linked to the lesson. Optional body overrides title/minutes. |

---

## Planner & calendar

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/planner` | `from`/`to` (`YYYY-MM-DD`, defaults roughly −3 → +10 days). Returns tasks, goals, minutes per date, daily goal, timezone. |
| `POST` | `/api/v1/planner/goals` | `{ "date": "2026-12-05", "targetMinutes": 45 }` (5–600). Upserts the daily goal. |

---

## Study sessions

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/study-sessions` | `days` (1–365, default 30). Returns `{ active, sessions }`. |
| `POST` | `/api/v1/study-sessions` | Start: `{ "category": "listening", "taskId": null, "notes": null }`. |
| `GET` | `/api/v1/study-sessions/active` | Current running/paused session. |
| `PATCH` | `/api/v1/study-sessions/:id` | `{ "action": "pause" \| "resume" \| "complete" \| "cancel" \| "update" }` plus optional `notes`, `category`, `taskId`. |

Completing a session writes minutes to analytics and updates daily goals/streaks
atomically.

---

## Resources

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/resources` | `search`, `type`, `level`, `bookmarked`. |
| `POST` | `/api/v1/resources` | Create a resource. |
| `PATCH` | `/api/v1/resources/:id` | Partial update, e.g. `{ "bookmarked": true }`. |
| `DELETE` | `/api/v1/resources/:id` | Soft delete. |
| `GET` | `/api/v1/resources/stats` | `{ total, completed, bookmarked }`. |

`type` is one of `book`, `course`, `video`, `podcast`, `website`, `pdf`, `note`.

---

## Profile & settings

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/profile` | Profile, settings, streak. |
| `PATCH` | `/api/v1/profile` | `name`, `image`, `level`, `dailyGoalMinutes` (5–300), `timezone`, `preferredLanguage` (`en|bn|de`), `onboardingCompleted`. |
| `GET` | `/api/v1/settings` | Study preferences. |
| `PATCH` | `/api/v1/settings` | Theme, week start, focus/break lengths, reminder time, booleans, target level, weekly goal. |

Password changes use Better Auth directly:

```ts
authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
```

---

## Enumerations

| Field | Values |
| --- | --- |
| Level | `A1`, `A2`, `B1`, `B2`, `C1` |
| Category | `vocabulary`, `grammar`, `listening`, `reading`, `speaking`, `writing`, `revision`, `assessment` |
| Task status | `not_started`, `in_progress`, `completed`, `skipped` |
| Priority | `low`, `medium`, `high`, `urgent` |
| Word type | `noun`, `verb`, `adjective`, `adverb`, `preposition`, `pronoun`, `conjunction`, `phrase`, `other` |
| Vocabulary status | `new`, `learning`, `reviewing`, `mastered` |
| Review grade | `again`, `hard`, `good`, `easy` |
| Resource type | `book`, `course`, `video`, `podcast`, `website`, `pdf`, `note` |
