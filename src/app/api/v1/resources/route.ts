import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import {
  cefrLevelSchema,
  resourceInputSchema,
  resourceTypeSchema,
} from "@/lib/validation/schemas";
import { createResource, listResources } from "@/server/services/resources";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const searchParams = request.nextUrl.searchParams;
    const type = resourceTypeSchema.safeParse(searchParams.get("type"));
    const level = cefrLevelSchema.safeParse(searchParams.get("level"));
    const bookmarked = searchParams.get("bookmarked");
    return ok(
      await listResources(user.id, {
        search: searchParams.get("search") ?? undefined,
        type: type.success ? type.data : undefined,
        level: level.success ? level.data : undefined,
        bookmarked:
          bookmarked === "true" ? true : bookmarked === "false" ? false : undefined,
      }),
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = resourceInputSchema.parse(await readJson(request));
    return ok(await createResource(user.id, input), undefined, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
