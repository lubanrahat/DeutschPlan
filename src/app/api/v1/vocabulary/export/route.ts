import { getApiUser, handleApiError } from "@/lib/api";
import { exportVocabulary } from "@/server/services/vocabulary";

export async function GET() {
  try {
    const user = await getApiUser();
    const rows = await exportVocabulary(user.id);
    const header = [
      "german",
      "english",
      "bengali",
      "article",
      "plural",
      "wordType",
      "exampleDe",
      "exampleEn",
      "pronunciation",
      "level",
      "topic",
      "difficulty",
      "status",
    ];
    const escape = (value: unknown) => {
      const text = value == null ? "" : String(value);
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const csv = [
      header.join(","),
      ...rows.map((row) =>
        [
          row.german,
          row.english,
          row.bengali,
          row.article,
          row.plural,
          row.wordType,
          row.exampleDe,
          row.exampleEn,
          row.pronunciation,
          row.level,
          row.topic,
          row.difficulty,
          row.status,
        ]
          .map(escape)
          .join(","),
      ),
    ].join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="deutschplan-vocabulary.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
