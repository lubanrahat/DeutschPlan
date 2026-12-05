import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import { getProfile, updateProfile } from "@/server/services/profile";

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
    const input = profileUpdateSchema.parse(await readJson(request));
    return ok(await updateProfile(user.id, input));
  } catch (error) {
    return handleApiError(error);
  }
}
