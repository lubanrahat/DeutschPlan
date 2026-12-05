import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getAnalyticsData } from "@/server/services/analytics";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const range = Math.min(
      365,
      Math.max(
        7,
        Number.parseInt(request.nextUrl.searchParams.get("range") ?? "30", 10),
      ),
    );
    return ok(await getAnalyticsData(user.id, range));
  } catch (error) {
    return handleApiError(error);
  }
}
