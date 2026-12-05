import { and, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { learningResources } from "@/db/schema";
import { HttpError } from "@/lib/api";
import type { z } from "zod";
import type {
  resourceInputSchema,
  resourceTypeSchema,
} from "@/lib/validation/schemas";

type ResourceInput = z.infer<typeof resourceInputSchema>;

export async function listResources(
  userId: string,
  filters: {
    search?: string;
    type?: z.infer<typeof resourceTypeSchema>;
    level?: "A1" | "A2" | "B1" | "B2" | "C1";
    bookmarked?: boolean;
  } = {},
) {
  const conditions = [
    eq(learningResources.userId, userId),
    isNull(learningResources.deletedAt),
  ];
  if (filters.search) {
    conditions.push(
      or(
        ilike(learningResources.title, `%${filters.search}%`),
        ilike(learningResources.description, `%${filters.search}%`),
      )!,
    );
  }
  if (filters.type) conditions.push(eq(learningResources.type, filters.type));
  if (filters.level) conditions.push(eq(learningResources.level, filters.level));
  if (filters.bookmarked !== undefined) {
    conditions.push(eq(learningResources.bookmarked, filters.bookmarked));
  }

  return db
    .select()
    .from(learningResources)
    .where(and(...conditions))
    .orderBy(desc(learningResources.bookmarked), desc(learningResources.createdAt));
}

export async function createResource(userId: string, input: ResourceInput) {
  const [row] = await db
    .insert(learningResources)
    .values({
      userId,
      title: input.title,
      description: input.description,
      type: input.type,
      url: input.url || null,
      level: input.level,
      category: input.category,
      bookmarked: input.bookmarked,
      completed: input.completed,
      completedAt: input.completed ? new Date() : null,
    })
    .returning();
  return row;
}

export async function updateResource(
  userId: string,
  resourceId: string,
  input: Partial<ResourceInput>,
) {
  const [row] = await db
    .update(learningResources)
    .set({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.url !== undefined ? { url: input.url || null } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.bookmarked !== undefined
        ? { bookmarked: input.bookmarked }
        : {}),
      ...(input.completed !== undefined
        ? {
            completed: input.completed,
            completedAt: input.completed ? new Date() : null,
          }
        : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(learningResources.id, resourceId),
        eq(learningResources.userId, userId),
        isNull(learningResources.deletedAt),
      ),
    )
    .returning();

  if (!row) {
    throw new HttpError(404, "Resource not found.", "RESOURCE_NOT_FOUND");
  }
  return row;
}

export async function deleteResource(userId: string, resourceId: string) {
  const [row] = await db
    .update(learningResources)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(learningResources.id, resourceId),
        eq(learningResources.userId, userId),
        isNull(learningResources.deletedAt),
      ),
    )
    .returning({ id: learningResources.id });
  if (!row) {
    throw new HttpError(404, "Resource not found.", "RESOURCE_NOT_FOUND");
  }
  return { id: row.id };
}

export async function getResourceStats(userId: string) {
  const [row] = await db
    .select({
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(*) filter (where ${learningResources.completed})::int`,
      bookmarked: sql<number>`count(*) filter (where ${learningResources.bookmarked})::int`,
    })
    .from(learningResources)
    .where(
      and(
        eq(learningResources.userId, userId),
        isNull(learningResources.deletedAt),
      ),
    );
  return row ?? { total: 0, completed: 0, bookmarked: 0 };
}
