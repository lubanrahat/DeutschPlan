import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { studySessionInputSchema } from "@/lib/validation/schemas";
import {
  getActiveSession,
  listStudySessions,
  startStudySession,
} from "@/server/services/study-sessions";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    const days = Math.min(
      365,
      Math.max(1, Number.parseInt(request.nextUrl.searchParams.get("days") ?? "30", 10)),
    );
    const [active, sessions] = await Promise.all([
      getActiveSession(user.id),
      listStudySessions(user.id, days),
    ]);
    return ok({ active, sessions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = studySessionInputSchema.parse(await readJson(request));
    return ok(await startStudySession(user.id, input), undefined, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
