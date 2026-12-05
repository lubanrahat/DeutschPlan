import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  isNull,
  isNotNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import type { z } from "zod";

import { db } from "@/db";
import {
  flashcardDecks,
  user,
  vocabulary,
  vocabularyReviews,
} from "@/db/schema";
import { HttpError } from "@/lib/api";
import {
  createNewFsrsState,
  retentionRate,
  scheduleVocabularyReview,
} from "@/lib/fsrs";
import type {
  vocabularyInputSchema,
  vocabularyQuerySchema,
} from "@/lib/validation/schemas";
import { toDateKey } from "@/lib/utils";
import { touchStreak, upsertDailyGoal } from "./streaks";

type VocabularyQuery = z.infer<typeof vocabularyQuerySchema>;
type VocabularyInput = z.infer<typeof vocabularyInputSchema>;

const vocabularySelection = {
  id: vocabulary.id,
  german: vocabulary.german,
  english: vocabulary.english,
  bengali: vocabulary.bengali,
  article: vocabulary.article,
  plural: vocabulary.plural,
  wordType: vocabulary.wordType,
  exampleDe: vocabulary.exampleDe,
  exampleEn: vocabulary.exampleEn,
  pronunciation: vocabulary.pronunciation,
  audioUrl: vocabulary.audioUrl,
  level: vocabulary.level,
  topic: vocabulary.topic,
  difficulty: vocabulary.difficulty,
  status: vocabulary.status,
  timesReviewed: vocabulary.timesReviewed,
  timesCorrect: vocabulary.timesCorrect,
  lastReviewedAt: vocabulary.lastReviewedAt,
  nextReviewAt: vocabulary.nextReviewAt,
  deckId: vocabulary.deckId,
  createdAt: vocabulary.createdAt,
  updatedAt: vocabulary.updatedAt,
};

export async function listVocabulary(userId: string, query: VocabularyQuery) {
  const conditions = [
    eq(vocabulary.userId, userId),
    isNull(vocabulary.deletedAt),
  ];

  if (query.search) {
    conditions.push(
      or(
        ilike(vocabulary.german, `%${query.search}%`),
        ilike(vocabulary.english, `%${query.search}%`),
        ilike(vocabulary.bengali, `%${query.search}%`),
      )!,
    );
  }
  if (query.level) conditions.push(eq(vocabulary.level, query.level));
  if (query.topic) conditions.push(eq(vocabulary.topic, query.topic));
  if (query.wordType) conditions.push(eq(vocabulary.wordType, query.wordType));
  if (query.status) conditions.push(eq(vocabulary.status, query.status));
  if (query.due === "true") {
    conditions.push(
      or(
        isNull(vocabulary.nextReviewAt),
        lte(vocabulary.nextReviewAt, new Date()),
      )!,
    );
  }

  const where = and(...conditions);
  const direction = query.order === "asc" ? asc : desc;
  const orderBy =
    query.sort === "german"
      ? direction(vocabulary.german)
      : query.sort === "nextReviewAt"
        ? direction(vocabulary.nextReviewAt)
        : direction(vocabulary.createdAt);

  const [rows, countResult, topics] = await Promise.all([
    db
      .select(vocabularySelection)
      .from(vocabulary)
      .where(where)
      .orderBy(orderBy)
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(vocabulary)
      .where(where),
    db
      .selectDistinct({ topic: vocabulary.topic })
      .from(vocabulary)
      .where(and(eq(vocabulary.userId, userId), isNull(vocabulary.deletedAt)))
      .orderBy(asc(vocabulary.topic)),
  ]);

  return {
    rows,
    topics: topics.map((item) => item.topic),
    total: countResult[0]?.count ?? 0,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / query.pageSize),
  };
}

export async function getVocabulary(userId: string, vocabularyId: string) {
  const [row] = await db
    .select(vocabularySelection)
    .from(vocabulary)
    .where(
      and(
        eq(vocabulary.id, vocabularyId),
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
      ),
    )
    .limit(1);

  if (!row) {
    throw new HttpError(404, "Vocabulary item not found.", "VOCAB_NOT_FOUND");
  }
  return row;
}

async function resolveDeckId(userId: string, deckId?: string | null) {
  if (deckId) {
    const [deck] = await db
      .select({ id: flashcardDecks.id })
      .from(flashcardDecks)
      .where(
        and(eq(flashcardDecks.id, deckId), eq(flashcardDecks.userId, userId)),
      )
      .limit(1);
    if (deck) return deck.id;
  }
  const [defaultDeck] = await db
    .select({ id: flashcardDecks.id })
    .from(flashcardDecks)
    .where(
      and(
        eq(flashcardDecks.userId, userId),
        eq(flashcardDecks.isDefault, true),
      ),
    )
    .limit(1);
  return defaultDeck?.id ?? null;
}

export async function createVocabulary(
  userId: string,
  input: VocabularyInput,
) {
  const fsrs = await createNewFsrsState();
  const deckId = await resolveDeckId(userId, input.deckId);

  const [row] = await db
    .insert(vocabulary)
    .values({
      userId,
      deckId,
      german: input.german,
      english: input.english,
      bengali: input.bengali,
      article: input.article,
      plural: input.plural,
      wordType: input.wordType,
      exampleDe: input.exampleDe,
      exampleEn: input.exampleEn,
      pronunciation: input.pronunciation,
      audioUrl: input.audioUrl || null,
      level: input.level,
      topic: input.topic,
      difficulty: input.difficulty,
      status: input.status,
      nextReviewAt: fsrs.fsrsDue,
      ...fsrs,
    })
    .returning({ id: vocabulary.id });

  return getVocabulary(userId, row!.id);
}

export async function updateVocabulary(
  userId: string,
  vocabularyId: string,
  input: Partial<VocabularyInput>,
) {
  await getVocabulary(userId, vocabularyId);

  const [row] = await db
    .update(vocabulary)
    .set({
      ...(input.german !== undefined ? { german: input.german } : {}),
      ...(input.english !== undefined ? { english: input.english } : {}),
      ...(input.bengali !== undefined ? { bengali: input.bengali } : {}),
      ...(input.article !== undefined ? { article: input.article } : {}),
      ...(input.plural !== undefined ? { plural: input.plural } : {}),
      ...(input.wordType !== undefined ? { wordType: input.wordType } : {}),
      ...(input.exampleDe !== undefined ? { exampleDe: input.exampleDe } : {}),
      ...(input.exampleEn !== undefined ? { exampleEn: input.exampleEn } : {}),
      ...(input.pronunciation !== undefined
        ? { pronunciation: input.pronunciation }
        : {}),
      ...(input.audioUrl !== undefined
        ? { audioUrl: input.audioUrl || null }
        : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.topic !== undefined ? { topic: input.topic } : {}),
      ...(input.difficulty !== undefined
        ? { difficulty: input.difficulty }
        : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.deckId !== undefined
        ? { deckId: await resolveDeckId(userId, input.deckId) }
        : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(vocabulary.id, vocabularyId),
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
      ),
    )
    .returning({ id: vocabulary.id });

  if (!row) {
    throw new HttpError(404, "Vocabulary item not found.", "VOCAB_NOT_FOUND");
  }
  return getVocabulary(userId, vocabularyId);
}

export async function deleteVocabulary(userId: string, vocabularyId: string) {
  const [row] = await db
    .update(vocabulary)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(vocabulary.id, vocabularyId),
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
      ),
    )
    .returning({ id: vocabulary.id });

  if (!row) {
    throw new HttpError(404, "Vocabulary item not found.", "VOCAB_NOT_FOUND");
  }
  return { id: row.id };
}

export async function importVocabulary(
  userId: string,
  rows: Omit<VocabularyInput, "deckId">[],
) {
  const deckId = await resolveDeckId(userId, null);
  const existing = await db
    .select({ german: vocabulary.german })
    .from(vocabulary)
    .where(and(eq(vocabulary.userId, userId), isNull(vocabulary.deletedAt)));
  const existingSet = new Set(
    existing.map((item) => item.german.trim().toLowerCase()),
  );

  const seen = new Set<string>();
  const uniqueRows = rows.filter((row) => {
    const key = row.german.trim().toLowerCase();
    if (existingSet.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const values = await Promise.all(
    uniqueRows.map(async (row) => {
      const fsrs = await createNewFsrsState();
      return {
        userId,
        deckId,
        german: row.german,
        english: row.english,
        bengali: row.bengali,
        article: row.article,
        plural: row.plural,
        wordType: row.wordType,
        exampleDe: row.exampleDe,
        exampleEn: row.exampleEn,
        pronunciation: row.pronunciation,
        audioUrl: row.audioUrl || null,
        level: row.level,
        topic: row.topic,
        difficulty: row.difficulty,
        status: row.status,
        nextReviewAt: fsrs.fsrsDue,
        ...fsrs,
      };
    }),
  );

  if (values.length) {
    await db.insert(vocabulary).values(values);
  }

  return {
    imported: values.length,
    skipped: rows.length - values.length,
    total: rows.length,
  };
}

export async function exportVocabulary(userId: string) {
  return db
    .select(vocabularySelection)
    .from(vocabulary)
    .where(and(eq(vocabulary.userId, userId), isNull(vocabulary.deletedAt)))
    .orderBy(desc(vocabulary.createdAt));
}

export async function getReviewQueue(userId: string, limit = 30) {
  const due = await db
    .select(vocabularySelection)
    .from(vocabulary)
    .where(
      and(
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
        or(
          isNull(vocabulary.nextReviewAt),
          lte(vocabulary.nextReviewAt, new Date()),
        )!,
      ),
    )
    .orderBy(asc(vocabulary.nextReviewAt))
    .limit(limit);

  const [stats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      due: sql<number>`count(*) filter (where ${vocabulary.nextReviewAt} is null or ${vocabulary.nextReviewAt} <= now())::int`,
      mastered: sql<number>`count(*) filter (where ${vocabulary.status} = 'mastered')::int`,
      reviews: sql<number>`coalesce(sum(${vocabulary.timesReviewed}),0)::int`,
      correct: sql<number>`coalesce(sum(${vocabulary.timesCorrect}),0)::int`,
    })
    .from(vocabulary)
    .where(and(eq(vocabulary.userId, userId), isNull(vocabulary.deletedAt)));

  return {
    cards: due,
    stats: {
      ...stats,
      retention: retentionRate(stats?.reviews ?? 0, stats?.correct ?? 0),
    },
  };
}

export async function reviewVocabulary(
  userId: string,
  vocabularyId: string,
  rating: "again" | "hard" | "good" | "easy",
  options: { durationMs?: number; reviewedAt?: string } = {},
) {
  const [existing] = await db
    .select()
    .from(vocabulary)
    .where(
      and(
        eq(vocabulary.id, vocabularyId),
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new HttpError(404, "Vocabulary item not found.", "VOCAB_NOT_FOUND");
  }

  const now = options.reviewedAt ? new Date(options.reviewedAt) : new Date();
  const result = await scheduleVocabularyReview(existing, rating, now);

  const nextStatus =
    result.scheduledDays >= 21 && result.state === 2
      ? "mastered"
      : result.reps <= 1
        ? "learning"
        : "reviewing";

  const updated = await db.transaction(async (tx) => {
    const updatedRows = await tx
      .update(vocabulary)
      .set({
        fsrsDue: result.dueAt,
        fsrsStability: result.stability,
        fsrsStabilityFast: result.stabilityFast,
        fsrsDifficulty: result.difficulty,
        fsrsElapsedDays: result.elapsedDays,
        fsrsScheduledDays: result.scheduledDays,
        fsrsReps: result.reps,
        fsrsLapses: result.lapses,
        fsrsState: result.state,
        fsrsLearningSteps: result.learningStep,
        fsrsLastReview: result.lastReviewAt,
        lastReviewedAt: now,
        nextReviewAt: result.dueAt,
        timesReviewed: existing.timesReviewed + 1,
        timesCorrect:
          existing.timesCorrect + (rating === "again" ? 0 : 1),
        status: nextStatus,
        updatedAt: now,
      })
      .where(
        and(
          eq(vocabulary.id, vocabularyId),
          eq(vocabulary.userId, userId),
        ),
      )
      .returning();
    return updatedRows;
  });

  await db.insert(vocabularyReviews).values({
    userId,
    vocabularyId,
    rating,
    reviewedAt: now,
    scheduledDays: result.scheduledDays,
    elapsedDays: result.elapsedDays,
    stability: result.stability,
    difficulty: result.difficulty,
    nextReviewAt: result.dueAt,
    durationMs: options.durationMs ?? 0,
  });

  const [profile] = await db
    .select({ timezone: user.timezone, dailyGoalMinutes: user.dailyGoalMinutes })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  const timezone = profile?.timezone ?? "UTC";
  await upsertDailyGoal({
    userId,
    date: toDateKey(now, timezone),
    targetMinutes: profile?.dailyGoalMinutes ?? 30,
    reviewsDelta: 1,
  });
  await touchStreak(userId, timezone);

  return {
    card: updated?.[0] ?? null,
    nextReviewAt: result.dueAt,
    scheduledDays: result.scheduledDays,
  };
}

export async function getVocabularyStats(userId: string) {
  const [stats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      due: sql<number>`count(*) filter (where ${vocabulary.nextReviewAt} <= now())::int`,
      learning: sql<number>`count(*) filter (where ${vocabulary.status} in ('learning','reviewing'))::int`,
      mastered: sql<number>`count(*) filter (where ${vocabulary.status} = 'mastered')::int`,
      reviews: sql<number>`coalesce(sum(${vocabulary.timesReviewed}),0)::int`,
      correct: sql<number>`coalesce(sum(${vocabulary.timesCorrect}),0)::int`,
    })
    .from(vocabulary)
    .where(and(eq(vocabulary.userId, userId), isNull(vocabulary.deletedAt)));

  return {
    ...(stats ?? {
      total: 0,
      due: 0,
      learning: 0,
      mastered: 0,
      reviews: 0,
      correct: 0,
    }),
    retention: retentionRate(stats?.reviews ?? 0, stats?.correct ?? 0),
  };
}

export async function getVocabularyGrowth(userId: string, days = 30) {
  const since = new Date(Date.now() - days * 86_400_000);
  return db
    .select({
      date: sql<string>`to_char(${vocabulary.createdAt}, 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(vocabulary)
    .where(
      and(
        eq(vocabulary.userId, userId),
        isNull(vocabulary.deletedAt),
        gte(vocabulary.createdAt, since),
        isNotNull(vocabulary.createdAt),
      ),
    )
    .groupBy(sql`to_char(${vocabulary.createdAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(${vocabulary.createdAt}, 'YYYY-MM-DD')`);
}
