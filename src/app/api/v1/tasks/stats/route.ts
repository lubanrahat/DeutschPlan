import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getTaskStats } from "@/server/services/tasks";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getTaskStats(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
