import { and, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  dailyGoals,
  studySessions,
  user,
  userSettings,
  userStreaks,
} from "@/db/schema";
import { HttpError } from "@/lib/api";
import type { z } from "zod";
import type {
  profileUpdateSchema,
  settingsUpdateSchema,
} from "@/lib/validation/schemas";
import { toDateKey } from "@/lib/utils";
import { getTasksForRange } from "./tasks";

export async function getProfile(userId: string) {
  const [profile] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      emailVerified: user.emailVerified,
      level: user.level,
      dailyGoalMinutes: user.dailyGoalMinutes,
      timezone: user.timezone,
      preferredLanguage: user.preferredLanguage,
      onboardingCompleted: user.onboardingCompleted,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!profile) {
    throw new HttpError(404, "Profile not found.", "PROFILE_NOT_FOUND");
  }

  let [settings] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (!settings) {
    await db
      .insert(userSettings)
      .values({ userId })
      .onConflictDoNothing();
    [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);
  }

  const [streak] = await db
    .select()
    .from(userStreaks)
    .where(eq(userStreaks.userId, userId))
    .limit(1);

  return {
    profile,
    settings: settings ?? null,
    streak: streak ?? null,
  };
}

export async function updateProfile(
  userId: string,
  input: z.infer<typeof profileUpdateSchema>,
) {
  const [row] = await db
    .update(user)
    .set({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.image !== undefined ? { image: input.image || null } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.dailyGoalMinutes !== undefined
        ? { dailyGoalMinutes: input.dailyGoalMinutes }
        : {}),
      ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
      ...(input.preferredLanguage !== undefined
        ? { preferredLanguage: input.preferredLanguage }
        : {}),
      ...(input.onboardingCompleted !== undefined
        ? { onboardingCompleted: input.onboardingCompleted }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(user.id, userId))
    .returning();

  if (!row) {
    throw new HttpError(404, "Profile not found.", "PROFILE_NOT_FOUND");
  }
  return getProfile(userId);
}

export async function updateSettings(
  userId: string,
  input: z.infer<typeof settingsUpdateSchema>,
) {
  await db
    .insert(userSettings)
    .values({ userId, ...input })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { ...input, updatedAt: new Date() },
    });

  return getProfile(userId);
}

export async function getPlannerWeek(
  userId: string,
  from: string,
  to: string,
) {
  const [profile] = await db
    .select({
      timezone: user.timezone,
      dailyGoalMinutes: user.dailyGoalMinutes,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  const timezone = profile?.timezone ?? "UTC";

  const [tasks, goals, sessions] = await Promise.all([
    getTasksForRange(userId, from, to),
    db
      .select()
      .from(dailyGoals)
      .where(
        and(
          eq(dailyGoals.userId, userId),
          gte(dailyGoals.date, from),
          lte(dailyGoals.date, to),
        ),
      ),
    db
      .select()
      .from(studySessions)
      .where(
        and(
          eq(studySessions.userId, userId),
          gte(studySessions.startedAt, new Date(`${from}T00:00:00Z`)),
          lte(studySessions.startedAt, new Date(`${to}T23:59:59Z`)),
        ),
      ),
  ]);

  const minutesByDate: Record<string, number> = {};
  for (const session of sessions) {
    if (session.status !== "completed") continue;
    const key = toDateKey(session.startedAt, timezone);
    minutesByDate[key] =
      (minutesByDate[key] ?? 0) + Math.round(session.durationSeconds / 60);
  }

  return {
    timezone,
    dailyGoalMinutes: profile?.dailyGoalMinutes ?? 30,
    tasks: tasks.map((task) => ({
      ...task,
      isOverdue:
        task.status !== "completed" &&
        (task.scheduledDate ?? "") < toDateKey(new Date(), timezone),
    })),
    goals,
    minutesByDate,
  };
}

export async function upsertPlannerGoal(
  userId: string,
  date: string,
  targetMinutes: number,
) {
  const [existing] = await db
    .select()
    .from(dailyGoals)
    .where(and(eq(dailyGoals.userId, userId), eq(dailyGoals.date, date)))
    .limit(1);

  const completedMinutes = existing?.completedMinutes ?? 0;

  const [row] = await db
    .insert(dailyGoals)
    .values({
      userId,
      date,
      targetMinutes,
      completedMinutes,
      goalMet: completedMinutes >= targetMinutes,
    })
    .onConflictDoUpdate({
      target: [dailyGoals.userId, dailyGoals.date],
      set: {
        targetMinutes,
        goalMet: sql`${dailyGoals.completedMinutes} >= ${targetMinutes}`,
        updatedAt: new Date(),
      },
    })
    .returning();

  return row;
}
