import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  learningLessons,
  learningLevels,
  learningModules,
  tasks,
  taskCategories,
  user,
  userLessonProgress,
} from "@/db/schema";
import { HttpError } from "@/lib/api";
import { touchStreak } from "./streaks";

export async function getRoadmap(userId: string) {
  const [levels, modules, lessons, progress, profile] = await Promise.all([
    db.select().from(learningLevels).orderBy(asc(learningLevels.orderIndex)),
    db
      .select()
      .from(learningModules)
      .orderBy(asc(learningModules.orderIndex)),
    db
      .select()
      .from(learningLessons)
      .orderBy(asc(learningLessons.orderIndex)),
    db
      .select()
      .from(userLessonProgress)
      .where(eq(userLessonProgress.userId, userId)),
    db
      .select({
        level: user.level,
        targetLevel: user.level,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1),
  ]);

  const progressByLesson = new Map(progress.map((item) => [item.lessonId, item]));
  const currentLevel = profile[0]?.level ?? "A1";

  const shapedLevels = levels.map((level) => {
    const levelModules = modules
      .filter((module) => module.levelId === level.id)
      .map((module) => {
        const moduleLessons = lessons
          .filter((lesson) => lesson.moduleId === module.id)
          .map((lesson) => {
            const lessonProgress = progressByLesson.get(lesson.id);
            return {
              ...lesson,
              status: lessonProgress?.status ?? "not_started",
              mastery: lessonProgress?.mastery ?? 0,
              completedAt: lessonProgress?.completedAt ?? null,
            };
          });
        const completed = moduleLessons.filter(
          (lesson) => lesson.status === "completed",
        ).length;
        return {
          ...module,
          lessons: moduleLessons,
          completedLessons: completed,
          totalLessons: moduleLessons.length,
          progress: moduleLessons.length
            ? Math.round((completed / moduleLessons.length) * 100)
            : 0,
        };
      });

    const allLessons = levelModules.flatMap((module) => module.lessons);
    const completed = allLessons.filter(
      (lesson) => lesson.status === "completed",
    ).length;
    const masteryValues = allLessons
      .map((lesson) => lesson.mastery)
      .filter((value) => value > 0);
    return {
      ...level,
      modules: levelModules,
      completedLessons: completed,
      totalLessons: allLessons.length,
      progress: allLessons.length
        ? Math.round((completed / allLessons.length) * 100)
        : 0,
      estimatedMastery:
        masteryValues.length > 0
          ? Math.round(
              masteryValues.reduce((sum, value) => sum + value, 0) /
                masteryValues.length,
            )
          : 0,
      isCurrent: level.code === currentLevel,
    };
  });

  const currentLevelData =
    shapedLevels.find((level) => level.isCurrent) ?? shapedLevels[0];
  const nextLesson =
    currentLevelData?.modules
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.status !== "completed") ??
    shapedLevels
      .flatMap((level) => level.modules)
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.status !== "completed") ??
    null;

  return {
    levels: shapedLevels,
    currentLevel: currentLevelData?.code ?? "A1",
    nextLesson,
    totals: {
      completed: shapedLevels.reduce(
        (sum, level) => sum + level.completedLessons,
        0,
      ),
      total: shapedLevels.reduce(
        (sum, level) => sum + level.totalLessons,
        0,
      ),
    },
  };
}

export async function updateLessonProgress(
  userId: string,
  lessonId: string,
  input: { status?: "in_progress" | "completed"; mastery?: number },
) {
  const [lesson] = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.id, lessonId))
    .limit(1);
  if (!lesson) {
    throw new HttpError(404, "Lesson not found.", "LESSON_NOT_FOUND");
  }

  const status = input.status ?? "in_progress";
  const mastery =
    input.mastery !== undefined
      ? Math.min(100, Math.max(0, input.mastery))
      : undefined;
  const now = new Date();

  await db
    .insert(userLessonProgress)
    .values({
      userId,
      lessonId,
      status,
      mastery: mastery ?? 0,
      completedAt: status === "completed" ? now : null,
    })
    .onConflictDoUpdate({
      target: [userLessonProgress.userId, userLessonProgress.lessonId],
      set: {
        status,
        ...(mastery !== undefined ? { mastery } : {}),
        completedAt: status === "completed" ? now : null,
        updatedAt: now,
      },
    });

  const [profile] = await db
    .select({ timezone: user.timezone })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  await touchStreak(userId, profile?.timezone ?? "UTC");

  const [row] = await db
    .select()
    .from(userLessonProgress)
    .where(
      and(
        eq(userLessonProgress.userId, userId),
        eq(userLessonProgress.lessonId, lessonId),
      ),
    )
    .limit(1);

  return row;
}

export async function createLessonTask(
  userId: string,
  lessonId: string,
  scheduledDate?: string,
) {
  const [lesson] = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.id, lessonId))
    .limit(1);
  if (!lesson) {
    throw new HttpError(404, "Lesson not found.", "LESSON_NOT_FOUND");
  }

  const [category] = await db
    .select({ id: taskCategories.id })
    .from(taskCategories)
    .where(eq(taskCategories.slug, "vocabulary"))
    .limit(1);

  const [task] = await db
    .insert(tasks)
    .values({
      userId,
      title: lesson.title,
      description: lesson.summary,
      categoryId: category?.id ?? null,
      level: "A1",
      priority: "medium",
      estimatedMinutes: lesson.estimatedMinutes,
      scheduledDate: scheduledDate ?? null,
      lessonId,
    })
    .returning();

  return task;
}
