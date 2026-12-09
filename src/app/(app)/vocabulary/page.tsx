import type { Metadata } from "next";

import {
  VocabularyManager,
  type VocabularyRow,
} from "@/components/vocabulary/vocabulary-manager";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { vocabularyQuerySchema } from "@/lib/validation/schemas";
import { listVocabulary } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "Vocabulary" };

export default async function VocabularyPage() {
  const session = await requireSession();
  const query = vocabularyQuerySchema.parse({ pageSize: "12" });
  const result = await listVocabulary(session.user.id, query);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Wortschatz"
        title="Vocabulary"
        description="Your personal word collection, scheduled by FSRS. Add nouns with their article, import a CSV, or export a backup."
      />
      <VocabularyManager
        initialWords={result.rows as VocabularyRow[]}
        initialTopics={result.topics}
        initialTotal={result.total}
      />
    </div>
  );
}
