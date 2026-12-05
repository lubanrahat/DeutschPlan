"use client";

import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle2,
  ListPlus,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
} from "@/components/ui/primitives";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

type Exercise = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export function GrammarPractice({
  slug,
  exercises,
  initialCompleted,
  initialCorrect,
  initialStatus,
}: {
  slug: string;
  exercises: Exercise[];
  initialCompleted: number;
  initialCorrect: number;
  initialStatus: string;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const answered = Object.keys(answers).length;
  const correct = useMemo(
    () =>
      Object.entries(answers).filter(
        ([index, value]) => exercises[Number(index)]?.answer === value,
      ).length,
    [answers, exercises],
  );
  const allAnswered = answered === exercises.length && exercises.length > 0;

  const save = useMutation({
    mutationFn: (markCompleted: boolean) =>
      apiFetch(`/api/v1/grammar/${slug}/progress`, {
        method: "PATCH",
        ...jsonBody({
          exercisesCompleted: initialCompleted + answered,
          exercisesCorrect: initialCorrect + correct,
          markCompleted: markCompleted || (allAnswered && correct === exercises.length),
        }),
      }),
    onSuccess: () => {
      toast.success("Grammar progress saved");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const revisionTask = useMutation({
    mutationFn: () =>
      apiFetch(`/api/v1/grammar/${slug}/tasks`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Revision task added to today's plan");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Practice</CardTitle>
            <p className="mt-1 text-xs text-muted">
              {exercises.length} questions · answer honestly, then save the
              attempt.
            </p>
          </div>
          <Badge tone={allAnswered ? "success" : "neutral"}>
            {answered}/{exercises.length} answered
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress
            value={exercises.length ? (answered / exercises.length) * 100 : 0}
            className="h-1.5"
          />
          {exercises.map((exercise, index) => {
            const selected = answers[index];
            const isChecked = checked[index];
            const isCorrect = selected === exercise.answer;
            return (
              <div
                key={`${exercise.question}-${index}`}
                className="rounded-2xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_42%,transparent)] p-4"
              >
                <p className="text-sm font-medium">
                  {index + 1}. {exercise.question}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {exercise.options.map((option, optionIndex) => {
                    const chosen = selected === optionIndex;
                    const showRight = isChecked && optionIndex === exercise.answer;
                    const showWrong = isChecked && chosen && !isCorrect;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          if (isChecked) return;
                          setAnswers((value) => ({ ...value, [index]: optionIndex }));
                        }}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                          chosen
                            ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                            : "border-[var(--card-border)] hover:border-[var(--card-border-strong)]",
                          showRight && "border-[var(--success)] bg-[var(--success-soft)]",
                          showWrong && "border-[var(--danger)] bg-[var(--danger-soft)]",
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant={isChecked ? "ghost" : "secondary"}
                    disabled={selected === undefined || isChecked}
                    onClick={() => setChecked((value) => ({ ...value, [index]: true }))}
                  >
                    <CheckCircle2 /> Check
                  </Button>
                  {isChecked ? (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-xs",
                        isCorrect ? "text-[var(--success)]" : "text-[var(--danger)]",
                      )}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {isCorrect ? "Correct" : "Not quite"}
                    </span>
                  ) : null}
                </div>
                {isChecked ? (
                  <p className="mt-2 rounded-lg bg-[var(--primary-soft)] px-3 py-2 text-xs leading-relaxed text-muted">
                    {exercise.explanation}
                  </p>
                ) : null}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--card-border)] pt-4">
            <Button
              onClick={() => save.mutate(false)}
              loading={save.isPending}
              disabled={answered === 0}
            >
              Save attempt
            </Button>
            <Button
              variant="secondary"
              onClick={() => save.mutate(true)}
              loading={save.isPending}
            >
              <CheckCircle2 /> Mark topic complete
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setAnswers({});
                setChecked({});
              }}
            >
              <RotateCcw /> Reset answers
            </Button>
            <Button
              variant="ghost"
              className="ml-auto"
              onClick={() => revisionTask.mutate()}
              loading={revisionTask.isPending}
            >
              <ListPlus /> Add revision task
            </Button>
          </div>
          <p className="text-[11px] text-muted">
            Current status: {initialStatus.replace("_", " ")} · saved attempts:{" "}
            {initialCompleted} ({initialCorrect} correct)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
