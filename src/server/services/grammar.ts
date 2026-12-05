import { and, asc, eq, sql } from "drizzle-orm";
import type { z } from "zod";

import { db } from "@/db";
import {
  grammarProgress,
  grammarTopics,
  taskCategories,
  tasks,
  user,
} from "@/db/schema";
import { HttpError } from "@/lib/api";
import type { grammarProgressInputSchema } from "@/lib/validation/schemas";
import { toDateKey } from "@/lib/utils";
import { touchStreak } from "./streaks";

type ProgressInput = z.infer<typeof grammarProgressInputSchema>;

export async function listGrammarTopics(
  userId: string,
  level?: "A1" | "A2" | "B1" | "B2" | "C1",
) {
  const rows = await db
    .select({
      id: grammarTopics.id,
      slug: grammarTopics.slug,
      level: grammarTopics.level,
      title: grammarTopics.title,
      titleDe: grammarTopics.titleDe,
      summary: grammarTopics.summary,
      orderIndex: grammarTopics.orderIndex,
      examples: grammarTopics.examples,
      progressId: grammarProgress.id,
      status: grammarProgress.status,
      mastery: grammarProgress.mastery,
      exercisesCompleted: grammarProgress.exercisesCompleted,
      exercisesCorrect: grammarProgress.exercisesCorrect,
      lastStudiedAt: grammarProgress.lastStudiedAt,
      completedAt: grammarProgress.completedAt,
    })
    .from(grammarTopics)
    .leftJoin(
      grammarProgress,
      and(
        eq(grammarProgress.topicId, grammarTopics.id),
        eq(grammarProgress.userId, userId),
      ),
    )
    .where(level ? eq(grammarTopics.level, level) : undefined)
    .orderBy(asc(grammarTopics.orderIndex));

  return rows.map((row) => ({
    ...row,
    status: row.status ?? "not_started",
    mastery: row.mastery ?? 0,
    exercisesCompleted: row.exercisesCompleted ?? 0,
    exercisesCorrect: row.exercisesCorrect ?? 0,
  }));
}

export async function getGrammarTopic(userId: string, slug: string) {
  const [row] = await db
    .select({
      topic: grammarTopics,
      progressId: grammarProgress.id,
      status: grammarProgress.status,
      mastery: grammarProgress.mastery,
      exercisesCompleted: grammarProgress.exercisesCompleted,
      exercisesCorrect: grammarProgress.exercisesCorrect,
      lastStudiedAt: grammarProgress.lastStudiedAt,
      completedAt: grammarProgress.completedAt,
    })
    .from(grammarTopics)
    .leftJoin(
      grammarProgress,
      and(
        eq(grammarProgress.topicId, grammarTopics.id),
        eq(grammarProgress.userId, userId),
      ),
    )
    .where(eq(grammarTopics.slug, slug))
    .limit(1);

  if (!row) {
    throw new HttpError(404, "Grammar topic not found.", "GRAMMAR_NOT_FOUND");
  }

  const [relatedTasks, relatedVocabulary] = await Promise.all([
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        status: tasks.status,
      })
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          eq(tasks.grammarTopicId, row.topic.id),
        ),
      )
      .limit(5),
    db.execute(sql`
      select id, german, english
      from vocabulary
      where user_id = ${userId}
        and deleted_at is null
        and (level = ${row.topic.level} or topic ilike ${`%${row.topic.title}%`})
      order by created_at desc
      limit 5
    `),
  ]);

  return {
    ...row.topic,
    progress: {
      status: row.status ?? "not_started",
      mastery: row.mastery ?? 0,
      exercisesCompleted: row.exercisesCompleted ?? 0,
      exercisesCorrect: row.exercisesCorrect ?? 0,
      lastStudiedAt: row.lastStudiedAt,
      completedAt: row.completedAt,
    },
    relatedTasks,
    relatedVocabulary: relatedVocabulary.rows,
  };
}

export async function updateGrammarProgress(
  userId: string,
  topicId: string,
  input: ProgressInput,
) {
  const [topic] = await db
    .select({ id: grammarTopics.id, title: grammarTopics.title })
    .from(grammarTopics)
    .where(eq(grammarTopics.id, topicId))
    .limit(1);
  if (!topic) {
    throw new HttpError(404, "Grammar topic not found.", "GRAMMAR_NOT_FOUND");
  }

  const [existing] = await db
    .select()
    .from(grammarProgress)
    .where(
      and(
        eq(grammarProgress.userId, userId),
        eq(grammarProgress.topicId, topicId),
      ),
    )
    .limit(1);

  const exercisesCompleted =
    input.exercisesCompleted ?? existing?.exercisesCompleted ?? 0;
  const exercisesCorrect =
    input.exercisesCorrect ?? existing?.exercisesCorrect ?? 0;
  const computedMastery = exercisesCompleted
    ? Math.round((exercisesCorrect / exercisesCompleted) * 100)
    : 0;
  const mastery = input.mastery ?? computedMastery;
  const markCompleted = input.markCompleted || input.status === "completed";
  const status = markCompleted
    ? "completed"
    : input.status ??
      (exercisesCompleted > 0 ? "learning" : existing?.status ?? "not_started");
  const now = new Date();

  await db
    .insert(grammarProgress)
    .values({
      userId,
      topicId,
      status,
      mastery: markCompleted ? 100 : Math.min(100, Math.max(0, mastery)),
      exercisesCompleted,
      exercisesCorrect,
      lastStudiedAt: now,
      completedAt: markCompleted ? existing?.completedAt ?? now : null,
    })
    .onConflictDoUpdate({
      target: [grammarProgress.userId, grammarProgress.topicId],
      set: {
        status,
        mastery: markCompleted ? 100 : Math.min(100, Math.max(0, mastery)),
        exercisesCompleted,
        exercisesCorrect,
        lastStudiedAt: now,
        completedAt: markCompleted ? existing?.completedAt ?? now : null,
        updatedAt: now,
      },
    });

  const [profile] = await db
    .select({ timezone: user.timezone })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  await touchStreak(userId, profile?.timezone ?? "UTC");

  return getGrammarTopicById(userId, topicId);
}

async function getGrammarTopicById(userId: string, topicId: string) {
  const [row] = await db
    .select({
      topic: grammarTopics,
      status: grammarProgress.status,
      mastery: grammarProgress.mastery,
      exercisesCompleted: grammarProgress.exercisesCompleted,
      exercisesCorrect: grammarProgress.exercisesCorrect,
      completedAt: grammarProgress.completedAt,
    })
    .from(grammarTopics)
    .leftJoin(
      grammarProgress,
      and(
        eq(grammarProgress.topicId, grammarTopics.id),
        eq(grammarProgress.userId, userId),
      ),
    )
    .where(eq(grammarTopics.id, topicId))
    .limit(1);

  return row;
}

export async function getGrammarStats(userId: string) {
  const [row] = await db
    .select({
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(${grammarProgress.id}) filter (where ${grammarProgress.status} = 'completed')::int`,
      learning: sql<number>`count(${grammarProgress.id}) filter (where ${grammarProgress.status} = 'learning')::int`,
      mastery: sql<number>`coalesce(avg(${grammarProgress.mastery}) filter (where ${grammarProgress.id} is not null),0)::int`,
    })
    .from(grammarTopics)
    .leftJoin(
      grammarProgress,
      and(
        eq(grammarProgress.topicId, grammarTopics.id),
        eq(grammarProgress.userId, userId),
      ),
    );

  return row ?? { total: 0, completed: 0, learning: 0, mastery: 0 };
}

export async function createGrammarRevisionTask(
  userId: string,
  topicId: string,
) {
  const [topic] = await db
    .select()
    .from(grammarTopics)
    .where(eq(grammarTopics.id, topicId))
    .limit(1);
  if (!topic) {
    throw new HttpError(404, "Grammar topic not found.", "GRAMMAR_NOT_FOUND");
  }

  const [category] = await db
    .select({ id: taskCategories.id })
    .from(taskCategories)
    .where(eq(taskCategories.slug, "grammar"))
    .limit(1);

  const [profile] = await db
    .select({ timezone: user.timezone })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const [task] = await db
    .insert(tasks)
    .values({
      userId,
      title: `Revise: ${topic.title}`,
      description: `Review ${topic.titleDe} and complete the practice exercises.`,
      categoryId: category?.id ?? null,
      level: topic.level,
      priority: "medium",
      estimatedMinutes: 20,
      scheduledDate: toDateKey(new Date(), profile?.timezone ?? "UTC"),
      grammarTopicId: topic.id,
    })
    .returning();

  return task;
}
