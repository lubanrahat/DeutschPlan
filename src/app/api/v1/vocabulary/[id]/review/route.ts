import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { reviewInputSchema } from "@/lib/validation/schemas";
import { reviewVocabulary } from "@/server/services/vocabulary";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = reviewInputSchema.parse(await readJson(request));
    return ok(
      await reviewVocabulary(user.id, id, input.rating, {
        durationMs: input.durationMs,
        reviewedAt: input.reviewedAt,
      }),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
