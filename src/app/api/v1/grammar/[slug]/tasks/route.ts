import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import {
  createGrammarRevisionTask,
  getGrammarTopic,
} from "@/server/services/grammar";

type Params = { params: Promise<{ slug: string }> };

export async function POST(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { slug } = await params;
    const topic = await getGrammarTopic(user.id, slug);
    return ok(await createGrammarRevisionTask(user.id, topic.id), undefined, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
