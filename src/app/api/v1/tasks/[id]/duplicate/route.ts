import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { duplicateTask } from "@/server/services/tasks";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await duplicateTask(user.id, id), undefined, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
