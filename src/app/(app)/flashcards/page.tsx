import type { Metadata } from "next";
import { Brain, Flame, Target, TimerReset } from "lucide-react";

import { FlashcardReview } from "@/components/flashcards/flashcard-review";
import {
  PageHeader,
  StatCard,
} from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { getReviewQueue } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const session = await requireSession();
  const queue = await getReviewQueue(session.user.id, 40);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Spaced repetition"
        title="Flashcards"
        description="A focused review session scheduled by FSRS. Reveal, grade honestly, and the algorithm handles the rest."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Due now"
          value={queue.stats.due}
          hint="Across your whole collection"
          icon={<Brain />}
          tone="accent"
        />
        <StatCard
          label="In this session"
          value={queue.cards.length}
          hint="Up to 40 cards"
          icon={<TimerReset />}
          tone="primary"
        />
        <StatCard
          label="Mastered"
          value={queue.stats.mastered}
          hint={`${queue.stats.total} total words`}
          icon={<Target />}
          tone="success"
        />
        <StatCard
          label="Retention"
          value={`${queue.stats.retention}%`}
          hint={`${queue.stats.correct}/${queue.stats.reviews} correct recalls`}
          icon={<Flame />}
          tone="info"
        />
      </div>
      <FlashcardReview
        cards={queue.cards.map((card) => ({
          id: card.id,
          german: card.german,
          english: card.english,
          bengali: card.bengali,
          article: card.article,
          plural: card.plural,
          exampleDe: card.exampleDe,
          exampleEn: card.exampleEn,
          pronunciation: card.pronunciation,
          level: card.level,
          topic: card.topic,
          timesReviewed: card.timesReviewed,
          nextReviewAt: card.nextReviewAt,
        }))}
        stats={queue.stats}
      />
    </div>
  );
}
