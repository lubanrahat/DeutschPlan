import type { NextRequest } from "next/server";
import { z } from "zod";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { updateLessonProgress } from "@/server/services/roadmap";

const bodySchema = z.object({
  status: z.enum(["in_progress", "completed"]).optional(),
  mastery: z.coerce.number().int().min(0).max(100).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = bodySchema.parse(await readJson(request));
    return ok(await updateLessonProgress(user.id, id, input));
  } catch (error) {
    return handleApiError(error);
  }
}
