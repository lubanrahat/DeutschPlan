"use client";

import { useForm } from "@tanstack/react-form";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Plus,
  Target,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Progress,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { categoryMeta, priorityMeta } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn, formatMinutes } from "@/lib/utils";

export type PlannerTask = {
  id: string;
  title: string;
  description: string | null;
  level: string;
  priority: string;
  status: string;
  estimatedMinutes: number;
  actualMinutes: number;
  scheduledDate: string | null;
  categorySlug: string | null;
  categoryLabel: string | null;
  isOverdue?: boolean;
};

type PlannerGoal = {
  id: string;
  date: string;
  targetMinutes: number;
  completedMinutes: number;
  goalMet: boolean;
};

export type PlannerData = {
  timezone: string;
  dailyGoalMinutes: number;
  tasks: PlannerTask[];
  goals: PlannerGoal[];
  minutesByDate: Record<string, number>;
};

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mondayOf(date: Date) {
  const copy = new Date(date);
  copy.setHours(12, 0, 0, 0);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return dateKey(copy);
}

function buildWeek(weekStart: string, today: string) {
  const start = new Date(`${weekStart}T12:00:00`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      key: dateKey(date),
      label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      dayNumber: date.getDate(),
      month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
      isToday: dateKey(date) === today,
    };
  });
}

function shiftWeek(weekStart: string, weeks: number) {
  const date = new Date(`${weekStart}T12:00:00`);
  date.setDate(date.getDate() + weeks * 7);
  return mondayOf(date);
}

export function PlannerBoard({
  initialData,
  initialWeekStart,
  today,
}: {
  initialData: PlannerData;
  initialWeekStart: string;
  today: string;
}) {
  const queryClient = useQueryClient();
  const [weekStart, setWeekStart] = useState(initialWeekStart);
  const [dialogDate, setDialogDate] = useState<string | null>(null);
  const [goalDate, setGoalDate] = useState<string | null>(null);
  const days = useMemo(() => buildWeek(weekStart, today), [weekStart, today]);

  const query = useQuery({
    queryKey: ["planner", weekStart],
    queryFn: () =>
      apiFetch<PlannerData>(
        `/api/v1/planner?from=${days[0].key}&to=${days[6].key}`,
      ),
    initialData: weekStart === initialWeekStart ? initialData : undefined,
    placeholderData: keepPreviousData,
  });

  const data = query.data ?? initialData;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["planner"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["tasks"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };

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
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const goalTargets = new Map(data.goals.map((goal) => [goal.date, goal]));
  const totalPlanned = data.tasks.reduce(
    (sum, task) => sum + task.estimatedMinutes,
    0,
  );
  const totalDone = data.tasks.filter((task) => task.status === "completed").length;

  return (
    <div className="space-y-5">
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="iconSm"
            onClick={() => setWeekStart((value) => shiftWeek(value, -1))}
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setWeekStart(initialWeekStart)}
          >
            This week
          </Button>
          <Button
            variant="secondary"
            size="iconSm"
            onClick={() => setWeekStart((value) => shiftWeek(value, 1))}
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="ml-2">
            <p className="text-sm font-semibold">
              {new Date(`${days[0].key}T12:00:00`).toLocaleDateString("en", {
                month: "long",
                day: "numeric",
              })}{" "}
              –{" "}
              {new Date(`${days[6].key}T12:00:00`).toLocaleDateString("en", {
                month: "long",
                day: "numeric",
              })}
            </p>
            <p className="text-2xs text-muted">
              {data.tasks.length} tasks · {formatMinutes(totalPlanned)} planned ·{" "}
              {totalDone} done
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="neutral">
            <Clock3 className="h-3 w-3" /> {data.timezone}
          </Badge>
          <Button onClick={() => setDialogDate(today)}>
            <Plus /> Schedule task
          </Button>
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {days.map((day) => {
          const tasks = data.tasks.filter(
            (task) => task.scheduledDate === day.key,
          );
          const minutes = data.minutesByDate[day.key] ?? 0;
          const goal = goalTargets.get(day.key);
          const target = goal?.targetMinutes ?? data.dailyGoalMinutes;
          const percent = Math.min(100, Math.round((minutes / Math.max(1, target)) * 100));
          const plannedMinutes = tasks.reduce(
            (sum, task) => sum + task.estimatedMinutes,
            0,
          );
          return (
            <div
              key={day.key}
              className={cn(
                "flex min-h-40 flex-col rounded-2xl border p-3 lg:min-h-52",
                day.isToday
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary-soft)_55%,var(--card-solid))]"
                  : "border-[var(--card-border)] bg-[var(--card-solid)]",
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className={cn(
                      "text-2xs font-semibold uppercase tracking-[0.16em]",
                      day.isToday ? "text-[var(--primary)]" : "text-muted",
                    )}
                  >
                    {day.label}
                  </p>
                  <p className="text-xl font-semibold tracking-tight">
                    {day.dayNumber}
                    <span className="ml-1 text-2xs font-normal text-muted">
                      {day.month}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => setGoalDate(day.key)}
                  className="rounded-lg p-1.5 text-muted transition-colors hover:bg-[var(--primary-soft)] hover:text-primary"
                  aria-label={`Set goal for ${day.key}`}
                >
                  <Target className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2 text-2xs text-muted">
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap">
                    {formatMinutes(minutes)} / {formatMinutes(target)}
                  </span>
                  <span className="tabular-nums">{percent}%</span>
                </div>
                <p className="mt-0.5 h-4 truncate">
                  {plannedMinutes
                    ? `${formatMinutes(plannedMinutes)} planned`
                    : "\u00A0"}
                </p>
                <Progress value={percent} className="mt-1 h-1" />
              </div>

              <div className="mt-2.5 flex flex-1 flex-col gap-1.5">
                {tasks.length === 0 ? (
                  <button
                    onClick={() => setDialogDate(day.key)}
                    className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--card-border-strong)] py-4 text-xs text-muted transition-colors hover:border-[var(--primary)] hover:text-primary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add task
                  </button>
                ) : (
                  tasks.map((task) => {
                    const meta = categoryMeta[task.categorySlug ?? "revision"];
                    const done = task.status === "completed";
                    const priority = priorityMeta[task.priority];
                    const urgent =
                      task.priority === "urgent" || task.priority === "high";
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "group rounded-lg border border-[var(--card-border)] bg-[var(--background-elevated)] p-2",
                          done && "opacity-60",
                        )}
                        style={
                          urgent
                            ? {
                                borderLeftWidth: 3,
                                borderLeftColor: priority?.color,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-start gap-1.5">
                          <button
                            onClick={() => toggle.mutate(task)}
                            disabled={toggle.isPending}
                            className={cn(
                              "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border",
                              done
                                ? "border-transparent bg-[var(--success)] text-white"
                                : "border-[var(--card-border-strong)]",
                            )}
                            aria-label={`Toggle ${task.title}`}
                          >
                            {done ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Circle className="h-2.5 w-2.5 text-transparent" />}
                          </button>
                          <p
                            className={cn(
                              "line-clamp-2 text-xs font-medium leading-snug",
                              done && "text-muted line-through",
                            )}
                          >
                            {task.title}
                          </p>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-2xs text-muted">
                          <span
                            className="min-w-0 truncate"
                            style={{ color: meta?.color }}
                          >
                            {task.categoryLabel ?? meta?.label}
                          </span>
                          <span className="shrink-0">·</span>
                          <span className="shrink-0">
                            {task.estimatedMinutes}m
                          </span>
                          {urgent ? (
                            <span className="sr-only">
                              Priority {priority?.label}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AddTaskDialog
        key={`task-${dialogDate ?? "closed"}`}
        date={dialogDate}
        onClose={() => setDialogDate(null)}
        onCreated={refresh}
      />
      <GoalDialog
        key={`goal-${goalDate ?? "closed"}`}
        date={goalDate}
        currentTarget={
          goalDate
            ? goalTargets.get(goalDate)?.targetMinutes ?? data.dailyGoalMinutes
            : data.dailyGoalMinutes
        }
        onClose={() => setGoalDate(null)}
        onSaved={refresh}
      />
    </div>
  );
}

function AddTaskDialog({
  date,
  onClose,
  onCreated,
}: {
  date: string | null;
  onClose: () => void;
  onCreated: () => void;
}) {
  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      category: "vocabulary",
      level: "A1",
      priority: "medium",
      estimatedMinutes: 20,
    },
    onSubmit: async ({ value }) => {
      await apiFetch("/api/v1/tasks", {
        method: "POST",
        ...jsonBody({ ...value, scheduledDate: date }),
      });
      toast.success("Task scheduled");
      form.reset();
      onClose();
      onCreated();
    },
  });

  return (
    <Dialog open={Boolean(date)} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule a task</DialogTitle>
          <DialogDescription>
            {date
              ? `For ${new Date(`${date}T12:00:00`).toLocaleDateString("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit().catch((error) => {
              toast.error(error instanceof Error ? error.message : "Check the form.");
            });
          }}
        >
          <form.Field
            name="title"
            validators={{ onChange: z.string().min(2, "Give the task a title.") }}
          >
            {(field) => (
              <div>
                <Label htmlFor="planner-title">Title</Label>
                <Input
                  id="planner-title"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Listen to a 10-minute podcast"
                />
                {field.state.meta.errors.length ? (
                  <p className="mt-1 text-xs text-[var(--danger)]">
                    {String(field.state.meta.errors[0]?.message ?? field.state.meta.errors[0])}
                  </p>
                ) : null}
              </div>
            )}
          </form.Field>
          <form.Field name="description">
            {(field) => (
              <div>
                <Label htmlFor="planner-description">Notes</Label>
                <Textarea
                  id="planner-description"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="min-h-16"
                  placeholder="Optional"
                />
              </div>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="category">
              {(field) => (
                <div>
                  <Label htmlFor="planner-category">Category</Label>
                  <Select
                    id="planner-category"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {Object.entries(categoryMeta).map(([slug, meta]) => (
                      <option key={slug} value={slug}>
                        {meta.label}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="estimatedMinutes">
              {(field) => (
                <div>
                  <Label htmlFor="planner-minutes">Minutes</Label>
                  <Input
                    id="planner-minutes"
                    type="number"
                    min={5}
                    max={480}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(Number(event.target.value))
                    }
                  />
                </div>
              )}
            </form.Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" loading={isSubmitting}>
                  <Plus /> Add to plan
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function GoalDialog({
  date,
  currentTarget,
  onClose,
  onSaved,
}: {
  date: string | null;
  currentTarget: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(currentTarget);
  const save = useMutation({
    mutationFn: () =>
      apiFetch("/api/v1/planner/goals", {
        method: "POST",
        ...jsonBody({ date, targetMinutes: value }),
      }),
    onSuccess: () => {
      toast.success("Daily goal updated");
      onClose();
      onSaved();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Dialog open={Boolean(date)} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[var(--primary)]" />
            Daily focus goal
          </DialogTitle>
          <DialogDescription>
            How many honest minutes do you want to study on this day?
          </DialogDescription>
        </DialogHeader>
        <div>
          <Label htmlFor="goal-minutes">Target minutes</Label>
          <Input
            id="goal-minutes"
            type="number"
            min={5}
            max={600}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => save.mutate()} loading={save.isPending}>
            Save goal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
