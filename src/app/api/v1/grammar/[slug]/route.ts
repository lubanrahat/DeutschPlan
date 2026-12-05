import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getGrammarTopic } from "@/server/services/grammar";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { slug } = await params;
    return ok(await getGrammarTopic(user.id, slug));
  } catch (error) {
    return handleApiError(error);
  }
}
