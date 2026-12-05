import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNull,
  lt,
  lte,
  or,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import {
  recurringTasks,
  taskCategories,
  taskCompletions,
  tasks,
  user,
} from "@/db/schema";
import { HttpError } from "@/lib/api";
import type { TaskInput } from "@/lib/validation/schemas";
import type { z } from "zod";
import type { taskQuerySchema } from "@/lib/validation/schemas";
import { toDateKey } from "@/lib/utils";
import { touchStreak, upsertDailyGoal } from "./streaks";

type TaskQuery = z.infer<typeof taskQuerySchema>;

const taskSelection = {
  id: tasks.id,
  title: tasks.title,
  description: tasks.description,
  level: tasks.level,
  priority: tasks.priority,
  status: tasks.status,
  estimatedMinutes: tasks.estimatedMinutes,
  actualMinutes: tasks.actualMinutes,
  scheduledDate: tasks.scheduledDate,
  deadline: tasks.deadline,
  notes: tasks.notes,
  lessonId: tasks.lessonId,
  grammarTopicId: tasks.grammarTopicId,
  vocabularyId: tasks.vocabularyId,
  recurringTaskId: tasks.recurringTaskId,
  completedAt: tasks.completedAt,
  createdAt: tasks.createdAt,
  updatedAt: tasks.updatedAt,
  categoryId: tasks.categoryId,
  categorySlug: taskCategories.slug,
  categoryLabel: taskCategories.label,
  categoryColor: taskCategories.color,
  categoryIcon: taskCategories.icon,
};

async function resolveCategoryId(category: string) {
  const [row] = await db
    .select({ id: taskCategories.id })
    .from(taskCategories)
    .where(eq(taskCategories.slug, category))
    .limit(1);
  return row?.id ?? null;
}

export async function listTasks(userId: string, query: TaskQuery) {
  const conditions = [eq(tasks.userId, userId), isNull(tasks.deletedAt)];

  if (query.status) conditions.push(eq(tasks.status, query.status));
  if (query.priority) conditions.push(eq(tasks.priority, query.priority));
  if (query.level) conditions.push(eq(tasks.level, query.level));
  if (query.category) {
    conditions.push(eq(taskCategories.slug, query.category));
  }
  if (query.search) {
    conditions.push(
      or(
        ilike(tasks.title, `%${query.search}%`),
        ilike(tasks.description, `%${query.search}%`),
      )!,
    );
  }
  if (query.from) conditions.push(gte(tasks.scheduledDate, query.from));
  if (query.to) conditions.push(lte(tasks.scheduledDate, query.to));
  if (query.overdue === "true") {
    conditions.push(
      and(
        inArray(tasks.status, ["not_started", "in_progress"]),
        or(
          lt(tasks.scheduledDate, toDateKey(new Date())),
          lt(tasks.deadline, new Date()),
        )!,
      )!,
    );
  }

  const where = and(...conditions);
  const direction = query.order === "desc" ? desc : asc;

  const orderBy =
    query.sort === "priority"
      ? sql`case ${tasks.priority}
          when 'urgent' then 0 when 'high' then 1
          when 'medium' then 2 else 3 end`
      : query.sort === "deadline"
        ? direction(tasks.deadline)
        : query.sort === "createdAt"
          ? direction(tasks.createdAt)
          : query.sort === "title"
            ? direction(tasks.title)
            : direction(tasks.scheduledDate);

  const [rows, countResult] = await Promise.all([
    db
      .select(taskSelection)
      .from(tasks)
      .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
      .where(where)
      .orderBy(orderBy, desc(tasks.createdAt))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tasks)
      .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
      .where(where),
  ]);

  return {
    rows,
    total: countResult[0]?.count ?? 0,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / query.pageSize),
  };
}

export async function getTask(userId: string, taskId: string) {
  const [row] = await db
    .select(taskSelection)
    .from(tasks)
    .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
      ),
    )
    .limit(1);

  if (!row) {
    throw new HttpError(404, "Task not found.", "TASK_NOT_FOUND");
  }
  return row;
}

export async function createTask(userId: string, input: TaskInput) {
  const categoryId = await resolveCategoryId(input.category);
  let recurringTaskId: string | null = null;

  if (input.recurrence) {
    const [recurrence] = await db
      .insert(recurringTasks)
      .values({
        userId,
        title: input.title,
        template: {
          category: input.category,
          level: input.level,
          priority: input.priority,
          estimatedMinutes: input.estimatedMinutes,
          description: input.description,
        },
        frequency: input.recurrence.frequency,
        daysOfWeek: input.recurrence.daysOfWeek ?? null,
        intervalCount: input.recurrence.intervalCount,
        nextRunAt: new Date(),
      })
      .returning({ id: recurringTasks.id });
    recurringTaskId = recurrence?.id ?? null;
  }

  const [row] = await db
    .insert(tasks)
    .values({
      userId,
      title: input.title,
      description: input.description,
      categoryId,
      level: input.level,
      priority: input.priority,
      status: input.status,
      estimatedMinutes: input.estimatedMinutes,
      scheduledDate: input.scheduledDate ?? null,
      deadline: input.deadline ? new Date(input.deadline) : null,
      notes: input.notes,
      lessonId: input.lessonId,
      grammarTopicId: input.grammarTopicId,
      vocabularyId: input.vocabularyId,
      recurringTaskId,
    })
    .returning({ id: tasks.id });

  return getTask(userId, row!.id);
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: Partial<TaskInput> & {
    actualMinutes?: number;
    completedAt?: string | null;
  },
) {
  const existing = await getTask(userId, taskId);
  const categoryId = input.category
    ? await resolveCategoryId(input.category)
    : undefined;

  const nextStatus = input.status ?? existing.status;
  const becomingComplete =
    nextStatus === "completed" && existing.status !== "completed";
  const reopening = nextStatus !== "completed" && existing.status === "completed";

  const [updated] = await db
    .update(tasks)
    .set({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(categoryId !== undefined ? { categoryId } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.estimatedMinutes !== undefined
        ? { estimatedMinutes: input.estimatedMinutes }
        : {}),
      ...(input.actualMinutes !== undefined
        ? { actualMinutes: Math.max(0, input.actualMinutes) }
        : {}),
      ...(input.scheduledDate !== undefined
        ? { scheduledDate: input.scheduledDate }
        : {}),
      ...(input.deadline !== undefined
        ? { deadline: input.deadline ? new Date(input.deadline) : null }
        : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.lessonId !== undefined ? { lessonId: input.lessonId } : {}),
      ...(input.grammarTopicId !== undefined
        ? { grammarTopicId: input.grammarTopicId }
        : {}),
      ...(input.vocabularyId !== undefined
        ? { vocabularyId: input.vocabularyId }
        : {}),
      ...(becomingComplete
        ? {
            completedAt: input.completedAt
              ? new Date(input.completedAt)
              : new Date(),
          }
        : {}),
      ...(reopening ? { completedAt: null } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
      ),
    )
    .returning({ id: tasks.id });

  if (!updated) {
    throw new HttpError(404, "Task not found.", "TASK_NOT_FOUND");
  }

  if (becomingComplete) {
    await db.insert(taskCompletions).values({
      userId,
      taskId,
      minutesSpent: input.actualMinutes ?? 0,
    });
    await recordCompletionGoal(userId, input.actualMinutes ?? 0);
  }

  return getTask(userId, taskId);
}

export async function completeTask(
  userId: string,
  taskId: string,
  minutesSpent?: number,
) {
  return updateTask(userId, taskId, {
    status: "completed",
    ...(minutesSpent !== undefined ? { actualMinutes: minutesSpent } : {}),
  });
}

async function recordCompletionGoal(userId: string, minutes: number) {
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
    date: toDateKey(new Date(), timezone),
    targetMinutes: profile?.dailyGoalMinutes ?? 30,
    tasksDelta: 1,
    minutesDelta: minutes,
  });
  await touchStreak(userId, timezone);
}

export async function deleteTask(userId: string, taskId: string) {
  const [row] = await db
    .update(tasks)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
      ),
    )
    .returning({ id: tasks.id });

  if (!row) {
    throw new HttpError(404, "Task not found.", "TASK_NOT_FOUND");
  }
  return { id: row.id };
}

export async function duplicateTask(userId: string, taskId: string) {
  const task = await getTask(userId, taskId);
  const [row] = await db
    .insert(tasks)
    .values({
      userId,
      title: `${task.title} (copy)`,
      description: task.description,
      categoryId: task.categoryId,
      level: task.level,
      priority: task.priority,
      status: "not_started",
      estimatedMinutes: task.estimatedMinutes,
      scheduledDate: task.scheduledDate,
      deadline: task.deadline,
      notes: task.notes,
      lessonId: task.lessonId,
      grammarTopicId: task.grammarTopicId,
      vocabularyId: task.vocabularyId,
    })
    .returning({ id: tasks.id });

  return getTask(userId, row!.id);
}

export async function getTaskStats(userId: string) {
  const [counts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(*) filter (where ${tasks.status} = 'completed')::int`,
      pending: sql<number>`count(*) filter (where ${tasks.status} in ('not_started','in_progress'))::int`,
      overdue: sql<number>`count(*) filter (where ${tasks.status} in ('not_started','in_progress') and ${tasks.scheduledDate} < current_date)::int`,
    })
    .from(tasks)
    .where(and(eq(tasks.userId, userId), isNull(tasks.deletedAt)));

  return counts ?? { total: 0, completed: 0, pending: 0, overdue: 0 };
}

export async function getTasksForRange(
  userId: string,
  from: string,
  to: string,
) {
  return db
    .select(taskSelection)
    .from(tasks)
    .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
    .where(
      and(
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
        gte(tasks.scheduledDate, from),
        lte(tasks.scheduledDate, to),
      ),
    )
    .orderBy(asc(tasks.scheduledDate), asc(tasks.priority));
}

export async function getTodayTasks(userId: string, dateKey: string) {
  return db
    .select(taskSelection)
    .from(tasks)
    .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
    .where(
      and(
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
        eq(tasks.scheduledDate, dateKey),
      ),
    )
    .orderBy(asc(tasks.status), asc(tasks.priority))
    .limit(20);
}

export async function getUpcomingTasks(
  userId: string,
  fromDateKey: string,
  limit = 6,
) {
  return db
    .select(taskSelection)
    .from(tasks)
    .leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
    .where(
      and(
        eq(tasks.userId, userId),
        isNull(tasks.deletedAt),
        gte(tasks.scheduledDate, fromDateKey),
        inArray(tasks.status, ["not_started", "in_progress"]),
      ),
    )
    .orderBy(asc(tasks.scheduledDate))
    .limit(limit);
}
