import type { NextRequest } from "next/server";
import { z } from "zod";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { isoDateSchema } from "@/lib/validation/schemas";
import { createLessonTask } from "@/server/services/roadmap";

const bodySchema = z.object({
  scheduledDate: isoDateSchema.optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const body = await readJson(request).catch(() => ({}));
    const input = bodySchema.parse(body ?? {});
    return ok(await createLessonTask(user.id, id, input.scheduledDate), undefined, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
