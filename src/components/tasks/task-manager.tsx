"use client";

import { useForm } from "@tanstack/react-form";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDownUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { categoryMeta, levelMeta, priorityMeta, statusMeta } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn, formatMinutes } from "@/lib/utils";

export type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  level: string;
  priority: string;
  status: string;
  estimatedMinutes: number;
  actualMinutes: number;
  scheduledDate: string | null;
  deadline: string | Date | null;
  categorySlug: string | null;
  categoryLabel: string | null;
  createdAt: string | Date;
};

type TasksResponse = {
  data: TaskRow[];
  meta?: { total?: number; totalPages?: number; page?: number };
};

const features = tableFeatures({});
const helper = createColumnHelper<typeof features, TaskRow>();

const createSchema = z.object({
  title: z.string().trim().min(2, "Give the task a title."),
  estimatedMinutes: z.number().min(5, "At least 5 minutes.").max(480),
});

function formatScheduled(value: string | null) {
  return value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en", {
        month: "short",
        day: "numeric",
      })
    : "Unscheduled";
}

const TASKS_PAGE_SIZE = 20;

export function TaskManager({
  initialTasks,
  today,
}: {
  initialTasks: TaskRow[];
  today: string;
}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [level, setLevel] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("scheduledDate");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  const queryKey = ["tasks", { search, status, level, category, sort }] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams({ pageSize: "100", sort, order: "asc" });
      if (search) params.set("search", search);
      if (status !== "all") params.set("status", status);
      if (level !== "all") params.set("level", level);
      if (category !== "all") params.set("category", category);
      const response = await fetch(`/api/v1/tasks?${params.toString()}`, {
        credentials: "same-origin",
      });
      const payload = (await response.json()) as TasksResponse & {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Could not load tasks.");
      }
      return payload.data ?? [];
    },
    initialData:
      search === "" && status === "all" && level === "all" && category === "all" && sort === "scheduledDate"
        ? initialTasks
        : undefined,
    placeholderData: keepPreviousData,
  });

  const tasks = query.data ?? [];

  const incomplete = tasks.filter(
    (task) => task.status === "not_started" || task.status === "in_progress",
  );
  const completed = tasks.filter((task) => task.status === "completed");
  const overdue = incomplete.filter(
    (task) => task.scheduledDate && task.scheduledDate < today,
  );

  const totalPages = Math.max(1, Math.ceil(tasks.length / TASKS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleTasks = tasks.slice(
    (currentPage - 1) * TASKS_PAGE_SIZE,
    currentPage * TASKS_PAGE_SIZE,
  );
  const firstShown = tasks.length === 0 ? 0 : (currentPage - 1) * TASKS_PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * TASKS_PAGE_SIZE, tasks.length);


  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["tasks"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };

  const toggleStatus = useMutation({
    mutationFn: (task: TaskRow) =>
      apiFetch(`/api/v1/tasks/${task.id}`, {
        method: "PATCH",
        ...jsonBody({
          status: task.status === "completed" ? "not_started" : "completed",
        }),
      }),
    onSuccess: (_data, task) => {
      toast.success(task.status === "completed" ? "Task reopened" : "Task completed");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/tasks/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Task moved to trash");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const duplicate = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/tasks/${id}/duplicate`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Task duplicated");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("title", {
          header: "Task",
          cell: (info) => {
            const task = info.row.original;
            const meta = categoryMeta[task.categorySlug ?? "revision"];
            return (
              <div className="flex items-start gap-3 py-1">
                <button
                  onClick={() => toggleStatus.mutate(task)}
                  disabled={toggleStatus.isPending}
                  className={cn(
                    "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
                    task.status === "completed"
                      ? "border-transparent bg-[var(--success)] text-white"
                      : "border-[var(--card-border-strong)] text-transparent hover:border-[var(--primary)]",
                  )}
                  aria-label={`Toggle ${task.title}`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </button>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "font-medium",
                      task.status === "completed" && "text-muted line-through",
                    )}
                  >
                    {task.title}
                  </p>
                  {task.description ? (
                    <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-muted">
                      {task.description}
                    </p>
                  ) : null}
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-2xs text-muted">
                    <span style={{ color: meta?.color }}>
                      {task.categoryLabel ?? meta?.label ?? "Task"}
                    </span>
                    <span>·</span>
                    <span>{levelMeta[task.level]?.label ?? task.level}</span>
                    <span>·</span>
                    <span>{formatMinutes(task.estimatedMinutes)}</span>
                  </div>
                </div>
              </div>
            );
          },
        }),
        helper.accessor("priority", {
          header: "Priority",
          cell: (info) => {
            const priority = priorityMeta[info.getValue()];
            return (
              <Badge
                tone="outline"
                style={{ color: priority?.color, borderColor: priority?.color }}
              >
                {priority?.label ?? info.getValue()}
              </Badge>
            );
          },
        }),
        helper.accessor("scheduledDate", {
          header: "Scheduled",
          cell: (info) => {
            const value = info.getValue();
            const isOverdue =
              value &&
              value < today &&
              info.row.original.status !== "completed";
            return (
              <span
                className={cn(
                  "text-xs",
                  isOverdue ? "font-medium text-[var(--danger)]" : "text-muted",
                )}
              >
                {formatScheduled(value)}
              </span>
            );
          },
        }),
        helper.accessor("status", {
          header: "Status",
          cell: (info) => {
            const meta = statusMeta[info.getValue()];
            return <Badge tone="neutral">{meta?.label ?? info.getValue()}</Badge>;
          },
        }),
        helper.display({
          id: "actions",
          header: "",
          cell: (info) => {
            const task = info.row.original;
            return (
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="iconSm"
                  onClick={() => duplicate.mutate(task.id)}
                  aria-label={`Duplicate ${task.title}`}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="iconSm"
                  onClick={() => {
                    if (window.confirm(`Delete “${task.title}”?`)) {
                      remove.mutate(task.id);
                    }
                  }}
                  aria-label={`Delete ${task.title}`}
                  className="text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          },
        }),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toggleStatus.isPending, duplicate.isPending, remove.isPending],
  );

  const table = useTable({ features, columns, data: tasks });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "Open tasks", value: incomplete.length, tone: "var(--primary)" },
          { label: "Completed", value: completed.length, tone: "var(--success)" },
          { label: "Overdue", value: overdue.length, tone: "var(--danger)" },
        ].map((stat) => (
          <Card
            key={stat.label}
            padding="sm"
            className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-2xs text-muted sm:text-xs">{stat.label}</span>
            <span className="text-lg font-semibold sm:text-xl" style={{ color: stat.tone }}>
              {stat.value}
            </span>
          </Card>
        ))}
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--card-border)] p-4 xl:flex-row xl:items-center">
          <div className="relative w-full xl:min-w-44 xl:max-w-sm xl:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search tasks…"
              className="pl-9"
              aria-label="Search tasks"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:shrink-0">
            <Select value={status} onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }} className="w-full sm:w-36" aria-label="Filter status">
              <option value="all">All statuses</option>
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </Select>
            <Select value={level} onChange={(event) => {
                setLevel(event.target.value);
                setPage(1);
              }} className="w-full sm:w-28" aria-label="Filter level">
              <option value="all">All levels</option>
              {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
            <Select value={category} onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }} className="w-full sm:w-40" aria-label="Filter category">
              <option value="all">All categories</option>
              {Object.entries(categoryMeta).map(([slug, meta]) => (
                <option key={slug} value={slug}>{meta.label}</option>
              ))}
            </Select>
            <Select value={sort} onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }} className="w-full sm:w-36" aria-label="Sort tasks">
              <option value="scheduledDate">By date</option>
              <option value="priority">By priority</option>
              <option value="createdAt">Newest</option>
              <option value="title">A–Z</option>
            </Select>
            <div className="col-span-2 sm:contents">
              <NewTaskDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                onCreated={refresh}
                triggerClassName="w-full sm:w-auto"
              />
            </div>
          </div>
        </div>

        {query.isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-xl bg-[var(--primary-soft)]" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="No tasks match those filters"
              description="Try clearing the filters or create a small task for today."
              action={
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus /> New task
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--card-border)] lg:hidden">
              {visibleTasks.map((task) => {
                const meta = categoryMeta[task.categorySlug ?? "revision"];
                const priority = priorityMeta[task.priority];
                const status = statusMeta[task.status];
                const isOverdue = Boolean(
                  task.scheduledDate &&
                    task.scheduledDate < today &&
                    task.status !== "completed",
                );
                return (
                  <div key={task.id} className="flex items-start gap-3 p-4">
                    <button
                      onClick={() => toggleStatus.mutate(task)}
                      disabled={toggleStatus.isPending}
                      className={cn(
                        "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors",
                        task.status === "completed"
                          ? "border-transparent bg-[var(--success)] text-white"
                          : "border-[var(--card-border-strong)] text-transparent hover:border-[var(--primary)]",
                      )}
                      aria-label={`Toggle ${task.title}`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          task.status === "completed" && "text-muted line-through",
                        )}
                      >
                        {task.title}
                      </p>
                      {task.description ? (
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                          {task.description}
                        </p>
                      ) : null}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs text-muted">
                        <span style={{ color: meta?.color }}>
                          {task.categoryLabel ?? meta?.label ?? "Task"}
                        </span>
                        <span>·</span>
                        <span>{levelMeta[task.level]?.label ?? task.level}</span>
                        <span>·</span>
                        <span>{formatMinutes(task.estimatedMinutes)}</span>
                        <span>·</span>
                        <span
                          className={cn(
                            isOverdue && "font-medium text-[var(--danger)]",
                          )}
                        >
                          {formatScheduled(task.scheduledDate)}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge
                          tone="outline"
                          style={{
                            color: priority?.color,
                            borderColor: priority?.color,
                          }}
                        >
                          {priority?.label ?? task.priority}
                        </Badge>
                        <Badge tone="neutral">{status?.label ?? task.status}</Badge>
                        <div className="ml-auto flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="iconSm"
                            onClick={() => duplicate.mutate(task.id)}
                            aria-label={`Duplicate ${task.title}`}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="iconSm"
                            onClick={() => {
                              if (window.confirm(`Delete “${task.title}”?`)) {
                                remove.mutate(task.id);
                              }
                            }}
                            aria-label={`Delete ${task.title}`}
                            className="text-[var(--danger)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-sm">
                <thead>
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id} className="border-b border-[var(--card-border)] text-left">
                      {group.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-4 py-3 text-2xs font-semibold uppercase tracking-[0.14em] text-muted"
                        >
                          {header.isPlaceholder ? null : (
                            <table.FlexRender header={header} />
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table
                    .getRowModel()
                    .rows.slice(
                      (currentPage - 1) * TASKS_PAGE_SIZE,
                      currentPage * TASKS_PAGE_SIZE,
                    )
                    .map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[var(--card-border)] transition-colors last:border-0 hover:bg-[color-mix(in_srgb,var(--primary-soft)_35%,transparent)]"
                    >
                      {row.getAllCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-2.5 align-middle">
                          <table.FlexRender cell={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--card-border)] px-4 py-3 text-2xs text-muted">
          <span>
            {tasks.length === 0
              ? "No tasks"
              : `Showing ${firstShown}–${lastShown} of ${tasks.length}`}
            {query.isFetching ? " · refreshing…" : ""}
          </span>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="iconSm"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-1 tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="iconSm"
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
                disabled={currentPage >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1">
              <ArrowDownUp className="h-3 w-3" /> Sorted by {sort}
            </span>
          )}
        </div>
      </Card>
    </div>
  );
}

function NewTaskDialog({
  open,
  onOpenChange,
  onCreated,
  triggerClassName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
  triggerClassName?: string;
}) {
  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      category: "vocabulary",
      level: "A1",
      priority: "medium",
      estimatedMinutes: 20,
      scheduledDate: new Date().toISOString().slice(0, 10),
    },
    onSubmit: async ({ value }) => {
      const parsed = createSchema.parse({
        title: value.title,
        estimatedMinutes: Number(value.estimatedMinutes),
      });
      await apiFetch("/api/v1/tasks", {
        method: "POST",
        ...jsonBody({ ...value, ...parsed }),
      });
      toast.success("Task created");
      form.reset();
      onOpenChange(false);
      onCreated();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className={triggerClassName}>
          <Plus /> New task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a task</DialogTitle>
          <DialogDescription>
            Keep it small enough to finish in one honest sitting.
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
                <Label htmlFor={field.name}>Title</Label>
                <Input
                  id={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Review 20 flashcards"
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
                <Label htmlFor={field.name}>Description</Label>
                <Textarea
                  id={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Optional context or success criteria"
                  className="min-h-20"
                />
              </div>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="category">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Category</Label>
                  <Select
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {Object.entries(categoryMeta).map(([slug, meta]) => (
                      <option key={slug} value={slug}>{meta.label}</option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="level">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Level</Label>
                  <Select
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="priority">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Priority</Label>
                  <Select
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {["low", "medium", "high", "urgent"].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="estimatedMinutes">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Minutes</Label>
                  <Input
                    id={field.name}
                    type="number"
                    min={5}
                    max={480}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                  />
                </div>
              )}
            </form.Field>
          </div>
          <form.Field name="scheduledDate">
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Scheduled date</Label>
                <Input
                  id={field.name}
                  type="date"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </div>
            )}
          </form.Field>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" loading={isSubmitting}>
                  <Pencil /> Create task
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
