import { and, asc, eq, gte, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  dailyGoals,
  learningLevels,
  learningLessons,
  learningModules,
  studySessions,
  tasks,
  user,
  userLessonProgress,
  userSettings,
  userStreaks,
  vocabulary,
  vocabularyReviews,
} from "@/db/schema";
import { toDateKey, todayKey } from "@/lib/utils";
import { getGrammarStats } from "./grammar";
import { getRoadmap } from "./roadmap";
import {
  getTodayTasks,
  getTaskStats,
  getUpcomingTasks,
} from "./tasks";
import { getVocabularyStats } from "./vocabulary";

type ActivityDay = {
  date: string;
  label: string;
  minutes: number;
  tasks: number;
  reviews: number;
};

function buildDays(count: number, timezone: string): ActivityDay[] {
  const days: ActivityDay[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * 86_400_000);
    days.push({
      date: toDateKey(date, timezone),
      label: new Intl.DateTimeFormat("en", {
        weekday: "short",
        timeZone: timezone,
      }).format(date),
      minutes: 0,
      tasks: 0,
      reviews: 0,
    });
  }
  return days;
}

function addToDays(
  days: ActivityDay[],
  index: Map<string, ActivityDay>,
  date: Date,
  timezone: string,
  field: "minutes" | "tasks" | "reviews",
  value: number,
) {
  const key = toDateKey(date, timezone);
  const day = index.get(key);
  if (day) day[field] += value;
}

export async function getDashboardData(userId: string) {
  const [profile] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!profile) return null;
  const timezone = profile.timezone || "UTC";
  const today = todayKey(timezone);
  const since = new Date(Date.now() - 190 * 86_400_000);

  const [
    taskStats,
    vocabStats,
    grammarStats,
    roadmap,
    todayTasks,
    upcomingTasks,
    streak,
    settings,
    todayGoal,
    completedSessions,
    completedTasks,
    recentReviews,
    goals,
  ] = await Promise.all([
    getTaskStats(userId),
    getVocabularyStats(userId),
    getGrammarStats(userId),
    getRoadmap(userId),
    getTodayTasks(userId, today),
    getUpcomingTasks(userId, today, 5),
    db
      .select()
      .from(userStreaks)
      .where(eq(userStreaks.userId, userId))
      .limit(1),
    db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1),
    db
      .select()
      .from(dailyGoals)
      .where(and(eq(dailyGoals.userId, userId), eq(dailyGoals.date, today)))
      .limit(1),
    db
      .select()
      .from(studySessions)
      .where(
        and(
          eq(studySessions.userId, userId),
          eq(studySessions.status, "completed"),
          gte(studySessions.startedAt, since),
        ),
      ),
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        completedAt: tasks.completedAt,
        categoryId: tasks.categoryId,
      })
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          eq(tasks.status, "completed"),
          gte(tasks.completedAt, since),
        ),
      )
      .orderBy(asc(tasks.completedAt)),
    db
      .select({
        rating: vocabularyReviews.rating,
        reviewedAt: vocabularyReviews.reviewedAt,
      })
      .from(vocabularyReviews)
      .where(
        and(
          eq(vocabularyReviews.userId, userId),
          gte(vocabularyReviews.reviewedAt, since),
        ),
      ),
    db
      .select()
      .from(dailyGoals)
      .where(
        and(
          eq(dailyGoals.userId, userId),
          gte(dailyGoals.date, toDateKey(since, timezone)),
        ),
      )
      .orderBy(asc(dailyGoals.date)),
  ]);

  const weekDays = buildDays(7, timezone);
  const weekIndex = new Map(weekDays.map((day) => [day.date, day]));
  const heatmapDays = buildDays(90, timezone);
  const heatmapIndex = new Map(heatmapDays.map((day) => [day.date, day]));
  const categoryMinutes: Record<string, number> = {};
  const activeDates = new Set<string>();

  for (const session of completedSessions) {
    const minutes = Math.round(session.durationSeconds / 60);
    addToDays(weekDays, weekIndex, session.startedAt, timezone, "minutes", minutes);
    addToDays(
      heatmapDays,
      heatmapIndex,
      session.startedAt,
      timezone,
      "minutes",
      minutes,
    );
    categoryMinutes[session.category] =
      (categoryMinutes[session.category] ?? 0) + minutes;
    activeDates.add(toDateKey(session.startedAt, timezone));
  }

  for (const task of completedTasks) {
    if (!task.completedAt) continue;
    addToDays(weekDays, weekIndex, task.completedAt, timezone, "tasks", 1);
    addToDays(heatmapDays, heatmapIndex, task.completedAt, timezone, "tasks", 1);
    activeDates.add(toDateKey(task.completedAt, timezone));
  }

  for (const review of recentReviews) {
    addToDays(weekDays, weekIndex, review.reviewedAt, timezone, "reviews", 1);
    addToDays(
      heatmapDays,
      heatmapIndex,
      review.reviewedAt,
      timezone,
      "reviews",
      1,
    );
    activeDates.add(toDateKey(review.reviewedAt, timezone));
  }

  const thisWeekMinutes = weekDays.reduce((sum, day) => sum + day.minutes, 0);
  const todayDay = weekDays[weekDays.length - 1];
  const todayMinutes = todayDay?.minutes ?? 0;
  const todayCompletedTasks = todayDay?.tasks ?? 0;
  const weekGoal = settings[0]?.weeklyGoalMinutes ?? profile.dailyGoalMinutes * 7;

  const currentGoal =
    todayGoal[0] ??
    ({
      targetMinutes: profile.dailyGoalMinutes,
      completedMinutes: todayMinutes,
      reviewsCompleted: todayDay?.reviews ?? 0,
      tasksCompleted: todayCompletedTasks,
      goalMet: todayMinutes >= profile.dailyGoalMinutes,
    } as const);

  return {
    profile,
    settings: settings[0] ?? null,
    streak: streak[0] ?? {
      currentStreak: 0,
      longestStreak: 0,
      lastStudyDate: null,
    },
    today,
    todayTasks,
    upcomingTasks,
    taskStats,
    vocabStats,
    grammarStats,
    roadmap: {
      currentLevel: roadmap.currentLevel,
      nextLesson: roadmap.nextLesson,
      totals: roadmap.totals,
      levels: roadmap.levels.map((level) => ({
        code: level.code,
        name: level.name,
        progress: level.progress,
        completedLessons: level.completedLessons,
        totalLessons: level.totalLessons,
        isCurrent: level.isCurrent,
      })),
    },
    goal: currentGoal,
    week: {
      minutes: thisWeekMinutes,
      goal: weekGoal,
      percent: Math.min(100, Math.round((thisWeekMinutes / Math.max(1, weekGoal)) * 100)),
      days: weekDays,
    },
    categoryMinutes,
    heatmap: heatmapDays,
    consistency: Math.round((activeDates.size / Math.max(1, 30)) * 100),
    goalHistory: goals.slice(-14),
  };
}

export async function getAnalyticsData(userId: string, rangeDays = 30) {
  const [profile] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!profile) return null;
  const timezone = profile.timezone || "UTC";
  const rangeStart = new Date(Date.now() - rangeDays * 86_400_000);
  const chartStart = new Date(Date.now() - 180 * 86_400_000);

  const [
    sessions,
    completedTasks,
    reviews,
    vocabRows,
    lessons,
    levels,
    modules,
    lessonProgress,
    streak,
    goals,
    vocabStats,
    taskStats,
    grammarStats,
  ] = await Promise.all([
    db
      .select()
      .from(studySessions)
      .where(
        and(
          eq(studySessions.userId, userId),
          eq(studySessions.status, "completed"),
          gte(studySessions.startedAt, chartStart),
        ),
      ),
    db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          eq(tasks.status, "completed"),
          gte(tasks.completedAt, chartStart),
        ),
      ),
    db
      .select()
      .from(vocabularyReviews)
      .where(
        and(
          eq(vocabularyReviews.userId, userId),
          gte(vocabularyReviews.reviewedAt, chartStart),
        ),
      ),
    db
      .select({
        createdAt: vocabulary.createdAt,
        level: vocabulary.level,
      })
      .from(vocabulary)
      .where(and(eq(vocabulary.userId, userId), sql`${vocabulary.deletedAt} is null`)),
    db.select().from(learningLessons),
    db.select().from(learningLevels).orderBy(asc(learningLevels.orderIndex)),
    db.select().from(learningModules),
    db
      .select()
      .from(userLessonProgress)
      .where(eq(userLessonProgress.userId, userId)),
    db
      .select()
      .from(userStreaks)
      .where(eq(userStreaks.userId, userId))
      .limit(1),
    db
      .select()
      .from(dailyGoals)
      .where(
        and(
          eq(dailyGoals.userId, userId),
          gte(dailyGoals.date, toDateKey(chartStart, timezone)),
        ),
      )
      .orderBy(asc(dailyGoals.date)),
    getVocabularyStats(userId),
    getTaskStats(userId),
    getGrammarStats(userId),
  ]);

  const daily = buildDays(rangeDays, timezone);
  const dailyIndex = new Map(daily.map((day) => [day.date, day]));
  const heatmap = buildDays(91, timezone);
  const heatmapIndex = new Map(heatmap.map((day) => [day.date, day]));
  const categories: Record<string, { minutes: number; tasks: number }> = {};
  const activeDates = new Set<string>();
  let totalMinutes = 0;
  let thisWeekMinutes = 0;
  let lastWeekMinutes = 0;
  const now = Date.now();

  for (const session of sessions) {
    const minutes = Math.round(session.durationSeconds / 60);
    totalMinutes += minutes;
    addToDays(daily, dailyIndex, session.startedAt, timezone, "minutes", minutes);
    addToDays(heatmap, heatmapIndex, session.startedAt, timezone, "minutes", minutes);
    const category = (categories[session.category] ??= { minutes: 0, tasks: 0 });
    category.minutes += minutes;
    activeDates.add(toDateKey(session.startedAt, timezone));
    const age = now - session.startedAt.getTime();
    if (age <= 7 * 86_400_000) thisWeekMinutes += minutes;
    else if (age <= 14 * 86_400_000) lastWeekMinutes += minutes;
  }

  for (const task of completedTasks) {
    if (!task.completedAt) continue;
    addToDays(daily, dailyIndex, task.completedAt, timezone, "tasks", 1);
    addToDays(heatmap, heatmapIndex, task.completedAt, timezone, "tasks", 1);
    activeDates.add(toDateKey(task.completedAt, timezone));
  }

  for (const review of reviews) {
    addToDays(daily, dailyIndex, review.reviewedAt, timezone, "reviews", 1);
    addToDays(heatmap, heatmapIndex, review.reviewedAt, timezone, "reviews", 1);
    activeDates.add(toDateKey(review.reviewedAt, timezone));
  }

  const months: {
    key: string;
    label: string;
    minutes: number;
    tasks: number;
    reviews: number;
  }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - i);
    months.push({
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
      minutes: 0,
      tasks: 0,
      reviews: 0,
    });
  }
  const monthIndex = new Map(months.map((month) => [month.key, month]));

  for (const session of sessions) {
    const key = session.startedAt.toISOString().slice(0, 7);
    const month = monthIndex.get(key);
    if (month) month.minutes += Math.round(session.durationSeconds / 60);
  }
  for (const task of completedTasks) {
    if (!task.completedAt) continue;
    const month = monthIndex.get(task.completedAt.toISOString().slice(0, 7));
    if (month) month.tasks += 1;
  }
  for (const review of reviews) {
    const month = monthIndex.get(review.reviewedAt.toISOString().slice(0, 7));
    if (month) month.reviews += 1;
  }

  const totalVocabulary = vocabRows.length;
  const recentVocabulary = vocabRows.filter(
    (item) => item.createdAt >= rangeStart,
  ).length;
  const growth: { date: string; total: number }[] = [];
  let running = totalVocabulary - recentVocabulary;
  for (const day of daily) {
    const created = vocabRows.filter(
      (item) => toDateKey(item.createdAt, timezone) === day.date,
    ).length;
    running += created;
    growth.push({ date: day.date, total: running });
  }

  const retentionBase = reviews.length
    ? Math.round(
        (reviews.filter((review) => review.rating !== "again").length /
          reviews.length) *
          100,
      )
    : vocabStats.retention;

  const completedLessonIds = new Set(
    lessonProgress
      .filter((item) => item.status === "completed")
      .map((item) => item.lessonId),
  );
  const masteryValues = lessonProgress
    .map((item) => item.mastery)
    .filter((value) => value > 0);
  const lessonMastery = masteryValues.length
    ? Math.round(
        masteryValues.reduce((sum, value) => sum + value, 0) /
          masteryValues.length,
      )
    : 0;
  const grammarMastery = grammarStats.mastery;
  const estimatedMastery = Math.round(
    lessonMastery * 0.4 + grammarMastery * 0.4 + retentionBase * 0.2,
  );

  const perLevel = levels.map((level) => {
    const levelModules = modules.filter((module) => module.levelId === level.id);
    const levelLessons = lessons.filter((lesson) =>
      levelModules.some((module) => module.id === lesson.moduleId),
    );
    const completed = levelLessons.filter((lesson) =>
      completedLessonIds.has(lesson.id),
    ).length;
    return {
      code: level.code,
      name: level.name,
      completed,
      total: levelLessons.length,
      progress: levelLessons.length
        ? Math.round((completed / levelLessons.length) * 100)
        : 0,
    };
  });

  return {
    profile,
    streak: streak[0] ?? {
      currentStreak: 0,
      longestStreak: 0,
      lastStudyDate: null,
    },
    totals: {
      studyMinutes: totalMinutes,
      sessions: sessions.length,
      tasksCompleted: taskStats.completed,
      pendingTasks: taskStats.pending,
      overdueTasks: taskStats.overdue,
      vocabulary: vocabStats.total,
      vocabularyMastered: vocabStats.mastered,
      grammarCompleted: grammarStats.completed,
      grammarTotal: grammarStats.total,
      reviews: reviews.length,
      retention: retentionBase,
      lessonsCompleted: completedLessonIds.size,
      estimatedMastery,
    },
    week: {
      minutes: thisWeekMinutes,
      previousMinutes: lastWeekMinutes,
      changePercent:
        lastWeekMinutes > 0
          ? Math.round(
              ((thisWeekMinutes - lastWeekMinutes) / lastWeekMinutes) * 100,
            )
          : thisWeekMinutes > 0
            ? 100
            : 0,
    },
    daily,
    heatmap,
    months,
    categories,
    vocabularyGrowth: growth,
    perLevel,
    consistency: Math.round((activeDates.size / rangeDays) * 100),
    activeDays: activeDates.size,
    goalHistory: goals,
  };
}
