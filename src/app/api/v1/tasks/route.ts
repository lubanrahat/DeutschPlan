import type { NextRequest } from "next/server";

import {
  getApiUser,
  handleApiError,
  ok,
  parseQuery,
  readJson,
} from "@/lib/api";
import {
  taskInputSchema,
  taskQuerySchema,
} from "@/lib/validation/schemas";
import { createTask, listTasks } from "@/server/services/tasks";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const query = parseQuery(taskQuerySchema, request.nextUrl.searchParams);
    const result = await listTasks(user.id, query);
    return ok(result.rows, {
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = taskInputSchema.parse(await readJson(request));
    const task = await createTask(user.id, input);
    return ok(task, undefined, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
