import { describe, expect, it } from "vitest";

import {
  createNewFsrsState,
  previewVocabularyReview,
  retentionRate,
  scheduleVocabularyReview,
  type FsrsVocabularyState,
} from "@/lib/fsrs";

const now = new Date("2026-01-01T09:00:00.000Z");

async function makeCard(): Promise<FsrsVocabularyState> {
  const state = await createNewFsrsState(now);
  return {
    id: "00000000-0000-0000-0000-000000000001",
    createdAt: now,
    ...state,
  };
}

describe("FSRS scheduling", () => {
  it("creates a new card state anchored at the provided time", async () => {
    const state = await createNewFsrsState(now);
    expect(state.fsrsDue).toBeInstanceOf(Date);
    expect(state.fsrsReps).toBe(0);
    expect(state.fsrsLapses).toBe(0);
    expect(state.fsrsState).toBe(0);
    expect(state.fsrsLastReview).toBeNull();
    expect(Number.isFinite(state.fsrsStability)).toBe(true);
    expect(Number.isFinite(state.fsrsDifficulty)).toBe(true);
  });

  it("schedules a good review into the future and increments reps", async () => {
    const card = await makeCard();
    const result = await scheduleVocabularyReview(
      card,
      "good",
      new Date(now.getTime() + 60_000),
    );

    expect(result.reps).toBeGreaterThan(0);
    expect(result.dueAt.getTime()).toBeGreaterThan(now.getTime());
    expect(result.stability).toBeGreaterThan(0);
    expect(result.lastReviewAt.getTime()).toBeGreaterThan(now.getTime());
    expect(result.elapsedDays).toBe(0);
  });

  it("previews all four grades with ISO due dates", async () => {
    const card = await makeCard();
    const preview = await previewVocabularyReview(card, now);

    expect(Object.keys(preview).sort()).toEqual([
      "again",
      "easy",
      "good",
      "hard",
    ]);
    for (const grade of ["again", "hard", "good", "easy"] as const) {
      expect(preview[grade].grade).toBe(grade);
      expect(new Date(preview[grade].dueAt).toString()).not.toBe("Invalid Date");
      expect(preview[grade].scheduledDays).toBeGreaterThanOrEqual(0);
    }
  });

  it("keeps new-card previews deterministic for the same input", async () => {
    const card = await makeCard();
    const first = await previewVocabularyReview(card, now);
    const second = await previewVocabularyReview(card, now);
    expect(first).toEqual(second);
  });

  it("computes retention from review counters", () => {
    expect(retentionRate(0, 0)).toBe(0);
    expect(retentionRate(10, 8)).toBe(80);
    expect(retentionRate(3, 1)).toBe(33);
  });
});
