import { getApiUser, handleApiError, ok } from "@/lib/api";
import { getVocabularyStats } from "@/server/services/vocabulary";

export async function GET() {
  try {
    const user = await getApiUser();
    return ok(await getVocabularyStats(user.id));
  } catch (error) {
    return handleApiError(error);
  }
}
