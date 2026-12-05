import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { studySessionActionSchema } from "@/lib/validation/schemas";
import { applySessionAction } from "@/server/services/study-sessions";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = studySessionActionSchema.parse(await readJson(request));
    return ok(
      await applySessionAction(user.id, id, input.action, {
        notes: input.notes,
        category: input.category,
        taskId: input.taskId,
      }),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
