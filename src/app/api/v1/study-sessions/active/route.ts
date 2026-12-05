import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getActiveSession } from "@/server/services/study-sessions";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getActiveSession(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
