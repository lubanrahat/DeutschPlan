import { describe, expect, it } from "vitest";

import {
  csvImportSchema,
  plannerGoalSchema,
  profileUpdateSchema,
  reviewInputSchema,
  settingsUpdateSchema,
  studySessionInputSchema,
  taskInputSchema,
  taskQuerySchema,
  vocabularyInputSchema,
} from "@/lib/validation/schemas";

describe("validation schemas", () => {
  it("applies calm defaults to a minimal task", () => {
    const task = taskInputSchema.parse({ title: "Review 20 cards" });
    expect(task.category).toBe("vocabulary");
    expect(task.level).toBe("A1");
    expect(task.priority).toBe("medium");
    expect(task.status).toBe("not_started");
    expect(task.estimatedMinutes).toBe(20);
  });

  it("rejects a task title that is too short and clamps range errors", () => {
    expect(taskInputSchema.safeParse({ title: "a" }).success).toBe(false);
    expect(
      taskInputSchema.safeParse({ title: "Valid", estimatedMinutes: 1 }).success,
    ).toBe(false);
    expect(
      taskInputSchema.safeParse({ title: "Valid", estimatedMinutes: 600 }).success,
    ).toBe(false);
  });

  it("normalizes empty optional task identifiers to null", () => {
    const task = taskInputSchema.parse({
      title: "Linked task",
      lessonId: "",
      vocabularyId: null,
    });
    expect(task.lessonId).toBeNull();
    expect(task.vocabularyId).toBeNull();
  });

  it("fills query defaults for task listing", () => {
    const query = taskQuerySchema.parse({});
    expect(query.sort).toBe("scheduledDate");
    expect(query.order).toBe("asc");
    expect(query.page).toBe(1);
    expect(query.pageSize).toBe(50);
  });

  it("coerces pagination numbers and rejects page zero", () => {
    const query = taskQuerySchema.parse({ page: "2", pageSize: "25" });
    expect(query.page).toBe(2);
    expect(query.pageSize).toBe(25);
    expect(taskQuerySchema.safeParse({ page: "0" }).success).toBe(false);
    expect(taskQuerySchema.safeParse({ pageSize: "101" }).success).toBe(false);
  });

  it("defaults vocabulary metadata without inventing translations", () => {
    const word = vocabularyInputSchema.parse({
      german: "die Wohnung",
      english: "the flat",
    });
    expect(word.wordType).toBe("other");
    expect(word.level).toBe("A1");
    expect(word.topic).toBe("Everyday life");
    expect(word.difficulty).toBe(2);
    expect(word.status).toBe("new");
    expect(vocabularyInputSchema.safeParse({ german: "Haus" }).success).toBe(false);
  });

  it("validates review grades and duration limits", () => {
    expect(reviewInputSchema.parse({ rating: "good" }).durationMs).toBe(0);
    expect(reviewInputSchema.safeParse({ rating: "perfect" }).success).toBe(false);
    expect(
      reviewInputSchema.safeParse({ rating: "good", durationMs: 600_001 }).success,
    ).toBe(false);
  });

  it("requires both columns in imported CSV rows", () => {
    expect(
      csvImportSchema.safeParse({ rows: [{ german: "Haus", english: "house" }] })
        .success,
    ).toBe(true);
    expect(
      csvImportSchema.safeParse({ rows: [{ german: "Haus" }] }).success,
    ).toBe(false);
    expect(csvImportSchema.safeParse({ rows: [] }).success).toBe(false);
  });

  it("defaults study sessions to vocabulary and converts empty task ids", () => {
    const session = studySessionInputSchema.parse({ taskId: "" });
    expect(session.category).toBe("vocabulary");
    expect(session.taskId).toBeNull();
  });

  it("validates planner goals and profile settings", () => {
    expect(
      plannerGoalSchema.safeParse({ date: "2026-02-30", targetMinutes: 30 })
        .success,
    ).toBe(false);
    expect(
      plannerGoalSchema.safeParse({ date: "02/30/2026", targetMinutes: 30 })
        .success,
    ).toBe(false);
    expect(plannerGoalSchema.safeParse({ date: "2026-02-01", targetMinutes: 4 }).success).toBe(false);

    expect(profileUpdateSchema.safeParse({ level: "D1" }).success).toBe(false);
    expect(profileUpdateSchema.parse({ level: "B2" }).level).toBe("B2");
    expect(profileUpdateSchema.safeParse({ dailyGoalMinutes: 1 }).success).toBe(false);
  });

  it("accepts partial settings but rejects impossible values", () => {
    expect(settingsUpdateSchema.parse({ theme: "dark" })).toEqual({ theme: "dark" });
    expect(settingsUpdateSchema.safeParse({ theme: "neon" }).success).toBe(false);
    expect(
      settingsUpdateSchema.safeParse({ weeklyGoalMinutes: 10 }).success,
    ).toBe(false);
    expect(settingsUpdateSchema.safeParse({ dailyReminderTime: "7pm" }).success).toBe(
      false,
    );
  });
});
