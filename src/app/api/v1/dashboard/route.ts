import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getDashboardData } from "@/server/services/analytics";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getDashboardData(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
