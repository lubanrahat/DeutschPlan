import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { grammarProgressInputSchema } from "@/lib/validation/schemas";
import {
  getGrammarTopic,
  updateGrammarProgress,
} from "@/server/services/grammar";

type Params = { params: Promise<{ slug: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { slug } = await params;
    const topic = await getGrammarTopic(user.id, slug);
    const input = grammarProgressInputSchema.parse(await readJson(request));
    return ok(await updateGrammarProgress(user.id, topic.id, input));
  } catch (error) {
    return handleApiError(error);
  }
}
