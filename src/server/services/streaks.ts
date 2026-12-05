import { and, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  dailyGoals,
  studySessions,
  userStreaks,
} from "@/db/schema";
import { toDateKey } from "@/lib/utils";

export async function touchStreak(userId: string, timezone = "UTC") {
  const today = toDateKey(new Date(), timezone);
  const [existing] = await db
    .select()
    .from(userStreaks)
    .where(eq(userStreaks.userId, userId))
    .limit(1);

  if (!existing) {
    await db
      .insert(userStreaks)
      .values({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastStudyDate: today,
      })
      .onConflictDoNothing();
    return;
  }

  if (existing.lastStudyDate === today) return;

  const yesterday = toDateKey(
    new Date(Date.now() - 86_400_000),
    timezone,
  );
  const nextStreak =
    existing.lastStudyDate === yesterday ? existing.currentStreak + 1 : 1;

  await db
    .update(userStreaks)
    .set({
      currentStreak: nextStreak,
      longestStreak: Math.max(existing.longestStreak, nextStreak),
      lastStudyDate: today,
      updatedAt: new Date(),
    })
    .where(eq(userStreaks.userId, userId));
}

export async function upsertDailyGoal(params: {
  userId: string;
  date: string;
  targetMinutes: number;
  minutesDelta?: number;
  tasksDelta?: number;
  reviewsDelta?: number;
}) {
  const {
    userId,
    date,
    targetMinutes,
    minutesDelta = 0,
    tasksDelta = 0,
    reviewsDelta = 0,
  } = params;

  await db
    .insert(dailyGoals)
    .values({
      userId,
      date,
      targetMinutes,
      completedMinutes: Math.max(0, minutesDelta),
      tasksCompleted: Math.max(0, tasksDelta),
      reviewsCompleted: Math.max(0, reviewsDelta),
      goalMet: minutesDelta >= targetMinutes,
    })
    .onConflictDoUpdate({
      target: [dailyGoals.userId, dailyGoals.date],
      set: {
        targetMinutes,
        completedMinutes: sql`greatest(0, ${dailyGoals.completedMinutes} + ${minutesDelta})`,
        tasksCompleted: sql`greatest(0, ${dailyGoals.tasksCompleted} + ${tasksDelta})`,
        reviewsCompleted: sql`greatest(0, ${dailyGoals.reviewsCompleted} + ${reviewsDelta})`,
        goalMet: sql`greatest(0, ${dailyGoals.completedMinutes} + ${minutesDelta}) >= ${targetMinutes}`,
        updatedAt: new Date(),
      },
    });
}

export async function getWeeklyGoalProgress(
  userId: string,
  days = 7,
) {
  const since = new Date(Date.now() - days * 86_400_000);
  const sessions = await db
    .select({
      startedAt: studySessions.startedAt,
      durationSeconds: studySessions.durationSeconds,
    })
    .from(studySessions)
    .where(
      and(
        eq(studySessions.userId, userId),
        eq(studySessions.status, "completed"),
        sql`${studySessions.startedAt} >= ${since}`,
      ),
    );

  return sessions.reduce((total, item) => {
    return total + Math.round(item.durationSeconds / 60);
  }, 0);
}
