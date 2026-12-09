"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge, Button, Card, Progress } from "@/components/ui/primitives";
import { categoryMeta } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn, formatMinutes } from "@/lib/utils";
import type { PlannerData, PlannerTask } from "@/components/planner/planner-board";

function key(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthStartKey(date: Date) {
  return key(new Date(date.getFullYear(), date.getMonth(), 1, 12));
}

function monthBounds(monthStart: string) {
  const start = new Date(`${monthStart}T12:00:00`);
  const first = new Date(start.getFullYear(), start.getMonth(), 1, 12);
  const last = new Date(start.getFullYear(), start.getMonth() + 1, 0, 12);
  const gridStart = new Date(first);
  const weekday = gridStart.getDay();
  gridStart.setDate(gridStart.getDate() - (weekday === 0 ? 6 : weekday - 1));
  return {
    from: key(first),
    to: key(last),
    gridStart: key(gridStart),
    label: first.toLocaleDateString("en", { month: "long", year: "numeric" }),
    month: first.getMonth(),
    year: first.getFullYear(),
  };
}

function shiftMonth(monthStart: string, offset: number) {
  const date = new Date(`${monthStart}T12:00:00`);
  return monthStartKey(new Date(date.getFullYear(), date.getMonth() + offset, 1, 12));
}

export function CalendarView({
  initialData,
  initialMonthStart,
  today,
}: {
  initialData: PlannerData;
  initialMonthStart: string;
  today: string;
}) {
  const queryClient = useQueryClient();
  const [monthStart, setMonthStart] = useState(initialMonthStart);
  const [selected, setSelected] = useState(today);
  const bounds = useMemo(() => monthBounds(monthStart), [monthStart]);

  const query = useQuery({
    queryKey: ["calendar", bounds.from, bounds.to],
    queryFn: () =>
      apiFetch<PlannerData>(`/api/v1/planner?from=${bounds.from}&to=${bounds.to}`),
    initialData:
      bounds.from === monthBounds(initialMonthStart).from ? initialData : undefined,
    placeholderData: (previous) => previous,
  });

  const data = query.data ?? initialData;

  const toggle = useMutation({
    mutationFn: (task: PlannerTask) =>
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
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["planner"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const cells = useMemo(() => {
    const start = new Date(`${bounds.gridStart}T12:00:00`);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return {
        key: key(date),
        day: date.getDate(),
        inMonth: date.getMonth() === bounds.month,
        isToday: key(date) === today,
      };
    });
  }, [bounds.gridStart, bounds.month, today]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, PlannerTask[]>();
    for (const task of data.tasks) {
      if (!task.scheduledDate) continue;
      const list = map.get(task.scheduledDate) ?? [];
      list.push(task);
      map.set(task.scheduledDate, list);
    }
    return map;
  }, [data.tasks]);

  const selectedTasks = tasksByDate.get(selected) ?? [];
  const selectedMinutes = data.minutesByDate[selected] ?? 0;
  const monthMinutes = Object.entries(data.minutesByDate)
    .filter(([date]) => date >= bounds.from && date <= bounds.to)
    .reduce((sum, [, minutes]) => sum + minutes, 0);
  const monthTasks = data.tasks.filter(
    (task) =>
      task.scheduledDate && task.scheduledDate >= bounds.from && task.scheduledDate <= bounds.to,
  );
  const monthDone = monthTasks.filter((task) => task.status === "completed").length;

  return (
    <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
      <Card className="overflow-hidden" padding="none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] p-4">
          <div>
            <p className="text-sm font-semibold">{bounds.label}</p>
            <p className="text-xs text-muted">
              {formatMinutes(monthMinutes)} studied · {monthDone}/{monthTasks.length} tasks
              done
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="iconSm"
              onClick={() => setMonthStart((value) => shiftMonth(value, -1))}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setMonthStart(initialMonthStart);
                setSelected(today);
              }}
            >
              Today
            </Button>
            <Button
              variant="secondary"
              size="iconSm"
              onClick={() => setMonthStart((value) => shiftMonth(value, 1))}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-[var(--card-border)] text-center text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label) => (
            <div key={label} className="py-2">
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((cell) => {
            const tasks = tasksByDate.get(cell.key) ?? [];
            const minutes = data.minutesByDate[cell.key] ?? 0;
            const done = tasks.filter((task) => task.status === "completed").length;
            const intensity = Math.min(1, minutes / 90);
            return (
              <button
                key={cell.key}
                onClick={() => setSelected(cell.key)}
                className={cn(
                  "relative min-h-14 border-b border-r border-[var(--card-border)] p-1.5 text-left align-top transition-colors last:border-r-0 hover:bg-[var(--primary-soft)] sm:min-h-20 sm:p-2",
                  !cell.inMonth && "opacity-40",
                  selected === cell.key && "bg-[var(--primary-soft)]",
                )}
                aria-label={`${cell.key}: ${minutes} minutes, ${tasks.length} tasks`}
              >
                <span
                  className={cn(
                    "grid h-6 w-6 place-items-center rounded-full text-xs font-medium",
                    cell.isToday && "bg-[var(--primary)] text-[var(--primary-foreground)]",
                  )}
                >
                  {cell.day}
                </span>
                {minutes > 0 ? (
                  <span
                    className="mt-1 block h-1 w-full rounded-full"
                    style={{
                      background: `color-mix(in srgb, var(--primary) ${30 + intensity * 65}%, transparent)`,
                    }}
                  />
                ) : null}
                {tasks.length > 0 ? (
                  <div className="mt-1.5 hidden space-y-0.5 sm:block">
                    {tasks.slice(0, 2).map((task) => (
                      <p
                        key={task.id}
                        className={cn(
                          "truncate text-2xs leading-tight",
                          task.status === "completed"
                            ? "text-muted line-through"
                            : "text-foreground/75",
                        )}
                      >
                        {task.title}
                      </p>
                    ))}
                    {tasks.length > 2 ? (
                      <p className="text-2xs text-muted">+{tasks.length - 2} more</p>
                    ) : null}
                  </div>
                ) : null}
                {tasks.length > 0 ? (
                  <div className="mt-1.5 flex gap-0.5 sm:hidden" aria-hidden>
                    {tasks.slice(0, 3).map((task) => (
                      <span
                        key={task.id}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          task.status === "completed"
                            ? "bg-[var(--success)]"
                            : "bg-[var(--primary)]",
                        )}
                      />
                    ))}
                  </div>
                ) : null}
                {done > 0 ? (
                  <CheckCircle2 className="absolute bottom-1 right-1 h-2.5 w-2.5 text-[var(--success)]" />
                ) : null}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="space-y-4">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-2xs uppercase tracking-[0.16em] text-muted">Selected day</p>
              <p className="mt-1 text-lg font-semibold">
                {new Date(`${selected}T12:00:00`).toLocaleDateString("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <Badge tone="primary">
              <Clock3 className="h-3 w-3" /> {formatMinutes(selectedMinutes)}
            </Badge>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-muted">
            <span>Task completion</span>
            <span>
              {selectedTasks.filter((task) => task.status === "completed").length}/
              {selectedTasks.length}
            </span>
          </div>
          <Progress
            value={
              selectedTasks.length
                ? (selectedTasks.filter((task) => task.status === "completed").length /
                    selectedTasks.length) *
                  100
                : 0
            }
            className="mt-1.5 h-1.5"
          />

          <div className="mt-4 space-y-2">
            {selectedTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--card-border-strong)] px-4 py-8 text-center text-sm text-muted">
                Nothing scheduled. Keep the day light or add a small task.
              </div>
            ) : (
              selectedTasks.map((task) => {
                const meta = categoryMeta[task.categorySlug ?? "revision"];
                const done = task.status === "completed";
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-2.5 rounded-xl border border-[var(--card-border)] p-2.5"
                  >
                    <button
                      onClick={() => toggle.mutate(task)}
                      disabled={toggle.isPending}
                      className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border",
                        done
                          ? "border-transparent bg-[var(--success)] text-white"
                          : "border-[var(--card-border-strong)]",
                      )}
                      aria-label={`Toggle ${task.title}`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      ) : (
                        <Circle className="h-2.5 w-2.5 text-transparent" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          done && "text-muted line-through",
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="text-2xs text-muted">
                        <span style={{ color: meta?.color }}>
                          {task.categoryLabel ?? meta?.label}
                        </span>{" "}
                        · {task.estimatedMinutes} min
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Button asChild variant="secondary" className="mt-4 w-full">
            <Link href="/planner">
              <CalendarDays /> Open weekly planner
            </Link>
          </Button>
        </Card>

        <Card padding="sm">
          <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted">
            How to read this
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            The darker a day, the more completed study minutes it holds. Tasks
            come from your planner. Nothing here is decorative — it is all your
            own records.
          </p>
        </Card>
      </div>
    </div>
  );
}
