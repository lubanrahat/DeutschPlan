import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { taskUpdateSchema } from "@/lib/validation/schemas";
import { deleteTask, getTask, updateTask } from "@/server/services/tasks";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await getTask(user.id, id));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = taskUpdateSchema.parse(await readJson(request));
    return ok(await updateTask(user.id, id, input));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await deleteTask(user.id, id));
  } catch (error) {
    return handleApiError(error);
  }
}
