import type { NextRequest } from "next/server";
import { z } from "zod";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { completeTask } from "@/server/services/tasks";

const bodySchema = z.object({
  minutesSpent: z.coerce.number().int().min(0).max(10_000).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const raw = await readJson(request).catch(() => ({}));
    const input = bodySchema.parse(raw);
    return ok(await completeTask(user.id, id, input.minutesSpent));
  } catch (error) {
    return handleApiError(error);
  }
}
