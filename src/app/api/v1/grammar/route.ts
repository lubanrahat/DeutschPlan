import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { cefrLevelSchema } from "@/lib/validation/schemas";
import { listGrammarTopics } from "@/server/services/grammar";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const rawLevel = request.nextUrl.searchParams.get("level");
    const parsed = rawLevel ? cefrLevelSchema.safeParse(rawLevel) : null;
    const level = parsed?.success ? parsed.data : undefined;
    return ok(await listGrammarTopics(user.id, level));
  } catch (error) {
    return handleApiError(error);
  }
}
