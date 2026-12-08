"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge, Button, Card, Progress } from "@/components/ui/primitives";
import { articleColor } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { relativeDueLabel } from "@/lib/utils";

type CardItem = {
  id: string;
  german: string;
  english: string;
  bengali: string | null;
  article: string | null;
  plural: string | null;
  exampleDe: string | null;
  exampleEn: string | null;
  pronunciation: string | null;
  level: string;
  topic: string;
  timesReviewed: number;
  nextReviewAt: string | Date | null;
};

type Stats = {
  total: number;
  due: number;
  mastered: number;
  retention: number;
};

const grades = [
  { value: "again", label: "Again", hint: "Forgot", tone: "var(--danger)" },
  { value: "hard", label: "Hard", hint: "Struggled", tone: "var(--accent)" },
  { value: "good", label: "Good", hint: "Recalled", tone: "var(--info)" },
  { value: "easy", label: "Easy", hint: "Instant", tone: "var(--success)" },
] as const;

export function FlashcardReview({
  cards,
  stats,
}: {
  cards: CardItem[];
  stats: Stats;
}) {
  const queryClient = useQueryClient();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [finished, setFinished] = useState(cards.length === 0);

  const current = cards[index];

  const grade = useMutation({
    mutationFn: (rating: string) =>
      apiFetch(`/api/v1/vocabulary/${current.id}/review`, {
        method: "POST",
        ...jsonBody({ rating, durationMs: Date.now() - startedAt }),
      }),
    onSuccess: (_data, rating) => {
      setReviewed((value) => value + 1);
      if (rating !== "again") setCorrect((value) => value + 1);
      setRevealed(false);
      setStartedAt(Date.now());
      if (index + 1 >= cards.length) {
        setFinished(true);
        queryClient.invalidateQueries({ queryKey: ["flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["analytics"] });
      } else {
        setIndex((value) => value + 1);
      }
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const submitGrade = useCallback(
    (rating: string) => {
      if (!revealed || grade.isPending) return;
      grade.mutate(rating);
    },
    [grade, revealed],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!revealed) setRevealed(true);
        return;
      }
      const map: Record<string, string> = {
        "1": "again",
        "2": "hard",
        "3": "good",
        "4": "easy",
      };
      if (map[event.key]) submitGrade(map[event.key]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, submitGrade]);

  if (finished) {
    const accuracy = reviewed ? Math.round((correct / reviewed) * 100) : 0;
    return (
      <Card variant="strong" className="mx-auto max-w-xl p-8 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-[var(--success-soft)] text-[var(--success)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight">
          {reviewed > 0 ? "Review complete" : "You are all caught up"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {reviewed > 0
            ? `You reviewed ${reviewed} card${reviewed === 1 ? "" : "s"} and recalled ${correct}. FSRS has scheduled the next appearances.`
            : "No cards are due right now. Your scheduler will bring words back when they are about to fade."}
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3 text-left">
          {[
            { label: "Reviewed", value: reviewed },
            { label: "Recalled", value: correct },
            { label: "Accuracy", value: `${accuracy}%` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--card-border)] p-3"
            >
              <p className="text-[10px] uppercase tracking-wider text-muted">
                {item.label}
              </p>
              <p className="mt-1 text-xl font-semibold">{item.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard">
              <ArrowLeft /> Dashboard
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/vocabulary">
              <Sparkles /> Manage vocabulary
            </Link>
          </Button>
        </div>
      </Card>
    );
  }

  const currentArticleColor = articleColor(current.article);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge tone="primary">
            {index + 1} / {cards.length}
          </Badge>
          <span className="text-xs text-muted">
            {stats.due} due · {stats.retention}% retention
          </span>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard">
            <ArrowLeft /> Exit
          </Link>
        </Button>
      </div>
      <Progress value={((index + (revealed ? 0.5 : 0)) / cards.length) * 100} className="h-1.5" />

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 16, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.99 }}
          transition={{ duration: 0.22 }}
        >
          <Card variant="strong" className="relative min-h-[360px] overflow-hidden p-0">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,var(--primary-soft),transparent_45%)]" />
            <button
              onClick={() => setRevealed((value) => !value)}
              className="relative flex min-h-[360px] w-full flex-col items-center justify-center px-6 py-12 text-center"
              aria-label={revealed ? "Hide answer" : "Reveal answer"}
            >
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted">
                <span>{current.level}</span>
                <span>·</span>
                <span>{current.topic}</span>
                <span>·</span>
                <span>{relativeDueLabel(current.nextReviewAt)}</span>
              </div>
              <div className="mt-6 flex items-baseline justify-center gap-2">
                {current.article ? (
                  <span
                    className="text-lg font-semibold"
                    style={{ color: currentArticleColor }}
                  >
                    {current.article}
                  </span>
                ) : null}
                <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  {current.german}
                </h2>
              </div>
              {current.pronunciation ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
                  <Volume2 className="h-3.5 w-3.5" />
                  {current.pronunciation}
                </p>
              ) : null}

              {revealed ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 max-w-md space-y-3"
                >
                  <p className="text-xl font-medium text-[var(--primary)]">
                    {current.english}
                  </p>
                  {current.bengali ? (
                    <p className="text-sm text-muted">{current.bengali}</p>
                  ) : null}
                  {current.plural ? (
                    <p className="text-xs text-muted">
                      Plural: <span className="text-foreground">{current.plural}</span>
                    </p>
                  ) : null}
                  {current.exampleDe ? (
                    <div className="rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_55%,transparent)] px-4 py-3">
                      <p className="text-sm italic">„{current.exampleDe}“</p>
                      {current.exampleEn ? (
                        <p className="mt-1 text-xs text-muted">{current.exampleEn}</p>
                      ) : null}
                    </div>
                  ) : null}
                </motion.div>
              ) : (
                <p className="mt-10 text-xs text-muted">
                  Tap the card or press Space to reveal
                </p>
              )}
            </button>
          </Card>
        </motion.div>
      </AnimatePresence>

      {revealed ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {grades.map((item, gradeIndex) => (
            <button
              key={item.value}
              onClick={() => submitGrade(item.value)}
              disabled={grade.isPending}
              className="group rounded-xl border border-[var(--card-border)] bg-[var(--card-solid)] p-3 text-left transition-[border-color,box-shadow,transform] duration-200 ease-brand hover:-translate-y-0.5 hover:border-[var(--card-border-strong)] disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold" style={{ color: item.tone }}>
                  {item.label}
                </span>
                <span className="rounded-md bg-[color-mix(in_srgb,var(--muted)_10%,transparent)] px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  {gradeIndex + 1}
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-muted">{item.hint}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex justify-center">
          <Button size="lg" variant="secondary" onClick={() => setRevealed(true)}>
            <RotateCcw /> Reveal answer
          </Button>
        </div>
      )}

      <p className="text-center text-[11px] text-muted">
        Grades feed the FSRS scheduler: <kbd>1</kbd> again · <kbd>2</kbd> hard ·{" "}
        <kbd>3</kbd> good · <kbd>4</kbd> easy
      </p>
    </div>
  );
}
