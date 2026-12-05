import {
  and,
  desc,
  eq,
  gte,
  inArray,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import { studySessions, tasks, user } from "@/db/schema";
import { HttpError } from "@/lib/api";
import type { studySessionInputSchema } from "@/lib/validation/schemas";
import type { z } from "zod";
import { toDateKey } from "@/lib/utils";
import { touchStreak, upsertDailyGoal } from "./streaks";

type StartSessionInput = z.infer<typeof studySessionInputSchema>;

function withElapsed<T extends {
  status: string;
  accumulatedSeconds: number;
  lastResumedAt: Date | null;
}>(session: T) {
  const liveSeconds =
    session.status === "active" && session.lastResumedAt
      ? Math.max(
          0,
          Math.floor((Date.now() - session.lastResumedAt.getTime()) / 1000),
        )
      : 0;
  return {
    ...session,
    elapsedSeconds: session.accumulatedSeconds + liveSeconds,
  };
}

export async function getActiveSession(userId: string) {
  const [row] = await db
    .select()
    .from(studySessions)
    .where(
      and(
        eq(studySessions.userId, userId),
        inArray(studySessions.status, ["active", "paused"]),
      ),
    )
    .orderBy(desc(studySessions.startedAt))
    .limit(1);

  return row ? withElapsed(row) : null;
}

export async function startStudySession(
  userId: string,
  input: StartSessionInput,
) {
  const existing = await getActiveSession(userId);
  if (existing) {
    throw new HttpError(
      409,
      "A study session is already running. Finish or cancel it first.",
      "SESSION_IN_PROGRESS",
      { sessionId: existing.id },
    );
  }

  if (input.taskId) {
    const [task] = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.id, input.taskId), eq(tasks.userId, userId)))
      .limit(1);
    if (!task) {
      throw new HttpError(404, "Linked task not found.", "TASK_NOT_FOUND");
    }
  }

  const now = new Date();
  const [row] = await db
    .insert(studySessions)
    .values({
      userId,
      category: input.category,
      taskId: input.taskId,
      notes: input.notes,
      status: "active",
      startedAt: now,
      lastResumedAt: now,
    })
    .returning();

  return withElapsed(row!);
}

export async function applySessionAction(
  userId: string,
  sessionId: string,
  action: "pause" | "resume" | "complete" | "cancel" | "update",
  input: {
    notes?: string | null;
    category?: StartSessionInput["category"];
    taskId?: string | null;
  } = {},
) {
  const [session] = await db
    .select()
    .from(studySessions)
    .where(
      and(eq(studySessions.id, sessionId), eq(studySessions.userId, userId)),
    )
    .limit(1);

  if (!session) {
    throw new HttpError(404, "Study session not found.", "SESSION_NOT_FOUND");
  }

  if (["completed", "cancelled"].includes(session.status)) {
    throw new HttpError(
      409,
      "This study session has already ended.",
      "SESSION_ENDED",
    );
  }

  const now = new Date();
  let elapsed = session.accumulatedSeconds;
  if (session.status === "active" && session.lastResumedAt) {
    elapsed += Math.max(
      0,
      Math.floor((now.getTime() - session.lastResumedAt.getTime()) / 1000),
    );
  }

  if (action === "update") {
    const [updated] = await db
      .update(studySessions)
      .set({
        notes: input.notes !== undefined ? input.notes : session.notes,
        category: input.category ?? session.category,
        taskId: input.taskId !== undefined ? input.taskId : session.taskId,
        updatedAt: now,
      })
      .where(eq(studySessions.id, sessionId))
      .returning();
    return withElapsed(updated!);
  }

  if (action === "pause") {
    if (session.status !== "active") {
      return withElapsed(session);
    }
    const [updated] = await db
      .update(studySessions)
      .set({
        status: "paused",
        pausedAt: now,
        accumulatedSeconds: elapsed,
        durationSeconds: elapsed,
        lastResumedAt: null,
        updatedAt: now,
      })
      .where(eq(studySessions.id, sessionId))
      .returning();
    return withElapsed(updated!);
  }

  if (action === "resume") {
    if (session.status !== "paused") {
      return withElapsed(session);
    }
    const [updated] = await db
      .update(studySessions)
      .set({
        status: "active",
        pausedAt: null,
        lastResumedAt: now,
        durationSeconds: elapsed,
        updatedAt: now,
      })
      .where(eq(studySessions.id, sessionId))
      .returning();
    return withElapsed(updated!);
  }

  const finalStatus = action === "complete" ? "completed" : "cancelled";
  const [updated] = await db
    .update(studySessions)
    .set({
      status: finalStatus,
      endedAt: now,
      pausedAt: null,
      lastResumedAt: null,
      accumulatedSeconds: elapsed,
      durationSeconds: elapsed,
      updatedAt: now,
    })
    .where(eq(studySessions.id, sessionId))
    .returning();

  if (action === "complete") {
    const minutes = Math.max(0, Math.round(elapsed / 60));
    if (session.taskId && minutes > 0) {
      await db
        .update(tasks)
        .set({
          actualMinutes: sql`${tasks.actualMinutes} + ${minutes}`,
          status: sql`case when ${tasks.status} = 'not_started' then 'in_progress'::task_status else ${tasks.status} end`,
          updatedAt: now,
        })
        .where(
          and(eq(tasks.id, session.taskId), eq(tasks.userId, userId)),
        );
    }

    const [profile] = await db
      .select({
        timezone: user.timezone,
        dailyGoalMinutes: user.dailyGoalMinutes,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    const timezone = profile?.timezone ?? "UTC";
    await upsertDailyGoal({
      userId,
      date: toDateKey(now, timezone),
      targetMinutes: profile?.dailyGoalMinutes ?? 30,
      minutesDelta: minutes,
    });
    await touchStreak(userId, timezone);
  }

  return withElapsed(updated!);
}

export async function listStudySessions(userId: string, days = 30) {
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await db
    .select()
    .from(studySessions)
    .where(
      and(
        eq(studySessions.userId, userId),
        gte(studySessions.startedAt, since),
      ),
    )
    .orderBy(desc(studySessions.startedAt))
    .limit(100);
  return rows.map(withElapsed);
}
