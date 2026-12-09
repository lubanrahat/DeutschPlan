"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

const ratings = [
  { id: "again", label: "Again", interval: "10 min", due: "in 10 minutes" },
  { id: "hard", label: "Hard", interval: "1 day", due: "tomorrow" },
  { id: "good", label: "Good", interval: "4 days", due: "in 4 days" },
  { id: "easy", label: "Easy", interval: "9 days", due: "in 9 days" },
] as const;

type RatingID = (typeof ratings)[number]["id"];

export function FlashcardDemo() {
  const [rating, setRating] = useState<RatingID | null>(null);
  const chosen = ratings.find((item) => item.id === rating) ?? null;

  return (
    <div className="mt-4 rounded-2xl border border-[var(--card-border)] bg-[var(--background-elevated)] p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 text-2xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              der
            </span>
            <p className="truncate text-lg font-semibold tracking-tight">
              Kaffee
            </p>
          </div>
          <p className="mt-1 text-xs text-muted">
            the coffee · <span className="italic">dair kah-FAY</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRating(null)}
          disabled={!rating}
          aria-label="Reset flashcard preview"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--card-border)] text-muted transition-colors hover:border-[var(--card-border-strong)] hover:text-foreground disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-2xs">
        <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent-ink)]" />
        <span className="text-muted">FSRS-6</span>
        <span aria-hidden="true" className="text-muted-soft">
          ·
        </span>
        <span aria-live="polite" className="font-medium text-foreground">
          {chosen ? `Next review ${chosen.due}` : "Due today"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {ratings.map((item) => {
          const active = item.id === rating;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setRating(item.id)}
              className={cn(
                "flex min-w-0 flex-col items-center rounded-lg border px-1 py-1.5 transition-colors",
                active
                  ? "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "border-[var(--card-border)] bg-[var(--card-solid)] text-foreground hover:border-[var(--card-border-strong)] hover:bg-[var(--primary-soft)]",
              )}
            >
              <span className="text-2xs font-semibold">{item.label}</span>
              <span
                className={cn(
                  "mt-0.5 text-2xs tabular-nums",
                  active ? "opacity-70" : "text-muted",
                )}
              >
                {item.interval}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
