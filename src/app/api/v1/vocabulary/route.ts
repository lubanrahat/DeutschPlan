import type { NextRequest } from "next/server";

import {
  getApiUser,
  handleApiError,
  ok,
  parseQuery,
  readJson,
} from "@/lib/api";
import {
  vocabularyInputSchema,
  vocabularyQuerySchema,
} from "@/lib/validation/schemas";
import {
  createVocabulary,
  listVocabulary,
} from "@/server/services/vocabulary";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const query = parseQuery(vocabularyQuerySchema, request.nextUrl.searchParams);
    const result = await listVocabulary(user.id, query);
    return ok(result.rows, {
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
      totalPages: result.totalPages,
      topics: result.topics,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = vocabularyInputSchema.parse(await readJson(request));
    return ok(await createVocabulary(user.id, input), undefined, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
