import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { settingsUpdateSchema } from "@/lib/validation/schemas";
import { getProfile, updateSettings } from "@/server/services/profile";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getProfile(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getApiUser();
    const input = settingsUpdateSchema.parse(await readJson(request));
    return ok(await updateSettings(user.id, input));
  } catch (error) {
    return handleApiError(error);
  }
}
