import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { vocabularyUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteVocabulary,
  getVocabulary,
  updateVocabulary,
} from "@/server/services/vocabulary";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await getVocabulary(user.id, id));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = vocabularyUpdateSchema.parse(await readJson(request));
    return ok(await updateVocabulary(user.id, id, input));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await deleteVocabulary(user.id, id));
  } catch (error) {
    return handleApiError(error);
  }
}
