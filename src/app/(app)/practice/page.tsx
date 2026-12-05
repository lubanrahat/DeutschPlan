import type { Metadata } from "next";

import { PracticeStudio } from "@/components/practice/practice-studio";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { listStudySessions } from "@/server/services/study-sessions";

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage() {
  const session = await requireSession();
  const sessions = await listStudySessions(session.user.id, 30);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Übung"
        title="Practice studio"
        description="Listening, speaking, reading and writing in one focused place. Pick a track, get a prompt matched to your level, and let the timer record the work."
      />
      <PracticeStudio
        level={session.user.level ?? "A1"}
        recentSessions={sessions.map((item) => ({
          id: item.id,
          category: item.category,
          startedAt: item.startedAt,
          durationSeconds: item.durationSeconds,
          status: item.status,
        }))}
      />
    </div>
  );
}
