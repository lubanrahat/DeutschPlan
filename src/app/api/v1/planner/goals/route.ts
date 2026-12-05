import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { plannerGoalSchema } from "@/lib/validation/schemas";
import { upsertPlannerGoal } from "@/server/services/profile";

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = plannerGoalSchema.parse(await readJson(request));
    return ok(
      await upsertPlannerGoal(user.id, input.date, input.targetMinutes),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
