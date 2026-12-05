import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getRoadmap } from "@/server/services/roadmap";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getRoadmap(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
