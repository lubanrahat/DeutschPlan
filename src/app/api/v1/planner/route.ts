import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getPlannerWeek } from "@/server/services/profile";

function dateKey(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const from = request.nextUrl.searchParams.get("from") ?? dateKey(-3);
    const to = request.nextUrl.searchParams.get("to") ?? dateKey(10);
    return ok(await getPlannerWeek(user.id, from, to));
  } catch (error) {
    return handleApiError(error);
  }
}
