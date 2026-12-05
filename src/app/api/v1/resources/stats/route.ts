import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getResourceStats } from "@/server/services/resources";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getResourceStats(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
