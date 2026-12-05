import type { NextRequest } from "next/server";

import { getApiUser, handleApiError, ok, readJson } from "@/lib/api";
import { csvImportSchema } from "@/lib/validation/schemas";
import { importVocabulary } from "@/server/services/vocabulary";

export async function POST(request: NextRequest) {
  try {
    const user = await getApiUser();
    const { rows } = csvImportSchema.parse(await readJson(request));
    const normalized = rows.map((row) => ({
      german: row.german,
      english: row.english,
      bengali: row.bengali ?? null,
      article: row.article ?? null,
      plural: row.plural ?? null,
      wordType: row.wordType ?? "other",
      exampleDe: row.exampleDe ?? null,
      exampleEn: row.exampleEn ?? null,
      pronunciation: row.pronunciation ?? null,
      audioUrl: null,
      level: row.level ?? "A1",
      topic: row.topic ?? "Everyday life",
      difficulty: row.difficulty ?? 2,
      status: "new" as const,
    }));
    return ok(await importVocabulary(user.id, normalized), undefined, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
