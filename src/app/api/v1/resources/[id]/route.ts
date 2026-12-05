import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { resourceUpdateSchema } from "@/lib/validation/schemas";
import { deleteResource, updateResource } from "@/server/services/resources";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    const input = resourceUpdateSchema.parse(await readJson(request));
    return ok(await updateResource(user.id, id, input));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const user = await getApiUser();
    const { id } = await params;
    return ok(await deleteResource(user.id, id));
  } catch (error) {
    return handleApiError(error);
  }
}
