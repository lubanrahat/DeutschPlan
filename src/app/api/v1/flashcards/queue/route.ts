import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getReviewQueue } from "@/server/services/vocabulary";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(request.nextUrl.searchParams.get("limit") ?? "30", 10)),
    );
    return ok(await getReviewQueue(user.id, limit));
  } catch (error) {
    return handleApiError(error);
  }
}
