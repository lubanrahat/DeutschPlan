"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2, Circle, Clock3 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Badge, EmptyState } from "@/components/ui/primitives";
import { categoryMeta, priorityMeta } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn, formatMinutes } from "@/lib/utils";

export type QuickTask = {
  id: string;
  title: string;
  status: string;
  priority: string;
  estimatedMinutes: number;
  categorySlug: string | null;
  categoryLabel: string | null;
};

export function TodayTasks({
  tasks,
  emptyLabel = "Nothing scheduled. Add a task or let the planner suggest your day.",
  compact = false,
}: {
  tasks: QuickTask[];
  emptyLabel?: string;
  compact?: boolean;
}) {
  const queryClient = useQueryClient();

  const toggle = useMutation({
    mutationFn: (task: QuickTask) =>
      apiFetch(`/api/v1/tasks/${task.id}`, {
        method: "PATCH",
        ...jsonBody({
          status: task.status === "completed" ? "not_started" : "completed",
        }),
      }),
    onSuccess: (_data, task) => {
      toast.success(
        task.status === "completed" ? "Task reopened" : "Task completed",
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="A clear day"
        description={emptyLabel}
        icon={<CheckCircle2 className="h-5 w-5" />}
      />
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => {
        const meta = categoryMeta[task.categorySlug ?? "revision"];
        const completed = task.status === "completed";
        return (
          <li
            key={task.id}
            className={cn(
              "group flex items-center gap-3 rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_48%,transparent)] px-3 py-2.5 transition-colors hover:border-[var(--card-border-strong)]",
              completed && "opacity-65",
            )}
          >
            <button
              onClick={() => toggle.mutate(task)}
              disabled={toggle.isPending}
              className={cn(
                "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
                completed
                  ? "border-transparent bg-[var(--success)] text-white"
                  : "border-[var(--card-border-strong)] text-transparent hover:border-[var(--primary)]",
              )}
              aria-label={completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
            >
              {completed ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Circle className="h-3 w-3" />
              )}
            </button>
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "truncate text-[13px] font-medium",
                  completed && "line-through text-muted",
                )}
              >
                {task.title}
              </p>
              <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted">
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: meta?.color }}
                >
                  {task.categoryLabel ?? meta?.label ?? "Task"}
                </span>
                <span className="text-[var(--card-border-strong)]">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-2.5 w-2.5" />
                  {formatMinutes(task.estimatedMinutes)}
                </span>
                {!compact ? (
                  <Badge
                    tone="outline"
                    className="ml-auto !px-1.5 !py-0.5 !text-[9px]"
                    style={{ color: priorityMeta[task.priority]?.color }}
                  >
                    {priorityMeta[task.priority]?.label ?? task.priority}
                  </Badge>
                ) : null}
              </div>
            </div>
            <Link
              href="/tasks"
              className="shrink-0 rounded-lg p-1.5 text-muted opacity-0 transition-opacity hover:bg-[var(--primary-soft)] hover:text-primary group-hover:opacity-100"
              aria-label="Open tasks"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
