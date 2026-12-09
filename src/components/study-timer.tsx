"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pause, Play, Square, TimerReset } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button, Select } from "@/components/ui/primitives";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { categoryMeta } from "@/lib/constants";
import { cn } from "@/lib/utils";

type ActiveSession = {
  id: string;
  category: string;
  status: "active" | "paused";
  elapsedSeconds: number;
} | null;

const categories = [
  "vocabulary",
  "grammar",
  "listening",
  "reading",
  "speaking",
  "writing",
  "revision",
];

function formatClock(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hours, minutes, secs]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function StudyTimer({ compact = false }: { compact?: boolean }) {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("vocabulary");

  const { data: session, isLoading } = useQuery({
    queryKey: ["study-session", "active"],
    queryFn: () => apiFetch<ActiveSession>("/api/v1/study-sessions/active"),
    refetchInterval: 60_000,
  });

  const start = useMutation({
    mutationFn: () =>
      apiFetch("/api/v1/study-sessions", {
        method: "POST",
        ...jsonBody({ category }),
      }),
    onSuccess: () => {
      toast.success("Focus session started");
      queryClient.invalidateQueries({ queryKey: ["study-session"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const action = useMutation({
    mutationFn: (input: "pause" | "resume" | "complete" | "cancel") =>
      apiFetch(`/api/v1/study-sessions/${session!.id}`, {
        method: "PATCH",
        ...jsonBody({ action: input }),
      }),
    onSuccess: (_data, input) => {
      toast.success(
        input === "complete"
          ? "Session saved to your study history"
          : input === "pause"
            ? "Session paused"
            : input === "resume"
              ? "Session resumed"
              : "Session cancelled",
      );
      queryClient.invalidateQueries({ queryKey: ["study-session"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const elapsed = session?.elapsedSeconds ?? 0;
  const meta = session ? categoryMeta[session.category] : null;

  if (isLoading) {
    return (
      <div className="hidden h-10 w-32 animate-pulse rounded-xl bg-[var(--primary-soft)] sm:block" />
    );
  }

  if (compact) {
    if (!session) {
      return (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => start.mutate()}
          loading={start.isPending}
        >
          <Play className="h-3.5 w-3.5" />
          Start focus
        </Button>
      );
    }
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex items-center gap-2 rounded-xl border border-[var(--card-border)] px-3 py-2 font-mono text-xs tabular-nums",
            session.status === "active" && "animate-pulse-ring",
          )}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: meta?.color ?? "var(--primary)" }}
          />
          <LiveClock
            key={`${session.id}-${session.status}`}
            base={elapsed}
            active={session.status === "active"}
          />
        </span>
        <Button
          size="iconSm"
          variant="secondary"
          aria-label={session.status === "active" ? "Pause" : "Resume"}
          onClick={() =>
            action.mutate(session.status === "active" ? "pause" : "resume")
          }
        >
          {session.status === "active" ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </Button>
        <Button
          size="iconSm"
          variant="primary"
          aria-label="Finish session"
          onClick={() => action.mutate("complete")}
        >
          <Square className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--background-elevated)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            Focus timer
          </p>
          <p className="mt-1 font-mono text-3xl font-semibold tabular-nums tracking-tight">
            {session ? (
              <LiveClock
                key={`${session.id}-${session.status}`}
                base={elapsed}
                active={session.status === "active"}
              />
            ) : (
              formatClock(0)
            )}
          </p>
          <p className="mt-1 text-xs text-muted">
            {session
              ? `${meta?.label ?? session.category} · ${session.status}`
              : "Track a real study session — every minute feeds your analytics."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!session ? (
            <>
              <Select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full sm:w-36 sm:shrink-0"
                aria-label="Study category"
              >
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {categoryMeta[value]?.label ?? value}
                  </option>
                ))}
              </Select>
              <Button
                onClick={() => start.mutate()}
                loading={start.isPending}
                className="w-full sm:w-auto"
              >
                <Play />
                Start session
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={() =>
                  action.mutate(session.status === "active" ? "pause" : "resume")
                }
                loading={action.isPending}
              >
                {session.status === "active" ? <Pause /> : <Play />}
                {session.status === "active" ? "Pause" : "Resume"}
              </Button>
              <Button
                onClick={() => action.mutate("complete")}
                loading={action.isPending}
              >
                <Square />
                Finish
              </Button>
              <Button
                variant="ghost"
                onClick={() => action.mutate("cancel")}
                aria-label="Cancel session"
              >
                <TimerReset />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LiveClock({ base, active }: { base: number; active: boolean }) {
  const [bonus, setBonus] = useState(0);

  useEffect(() => {
    if (!active) return;
    const started = Date.now();
    const interval = window.setInterval(() => {
      setBonus(Math.floor((Date.now() - started) / 1000));
    }, 1_000);
    return () => window.clearInterval(interval);
  }, [active]);

  return <>{formatClock(base + bonus)}</>;
}
