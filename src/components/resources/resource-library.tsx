"use client";

import { useForm } from "@tanstack/react-form";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Headphones,
  Library,
  NotebookPen,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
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
import { levelMeta } from "@/lib/constants";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

export type ResourceRow = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  level: string;
  category: string;
  bookmarked: boolean;
  completed: boolean;
  createdAt: string | Date;
};

export const resourceTypeMeta: Record<
  string,
  { label: string; color: string; icon: typeof BookOpen }
> = {
  book: { label: "Book", color: "var(--cat-vocabulary)", icon: BookOpen },
  course: { label: "Course", color: "var(--cat-grammar)", icon: GraduationCap },
  video: { label: "Video", color: "var(--cat-listening)", icon: Film },
  podcast: { label: "Podcast", color: "var(--cat-writing)", icon: Headphones },
  website: { label: "Website", color: "var(--cat-speaking)", icon: Globe },
  pdf: { label: "PDF", color: "var(--cat-reading)", icon: FileText },
  note: { label: "Note", color: "var(--cat-revision)", icon: NotebookPen },
};

export function ResourceLibrary({
  initialResources,
  initialStats,
}: {
  initialResources: ResourceRow[];
  initialStats: { total: number; completed: number; bookmarked: number };
}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [level, setLevel] = useState("all");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (type !== "all") params.set("type", type);
  if (level !== "all") params.set("level", level);
  if (bookmarkedOnly) params.set("bookmarked", "true");
  const isDefault = !search && type === "all" && level === "all" && !bookmarkedOnly;

  const query = useQuery({
    queryKey: ["resources", { search, type, level, bookmarkedOnly }],
    queryFn: () =>
      apiFetch<ResourceRow[]>(`/api/v1/resources?${params.toString()}`),
    initialData: isDefault ? initialResources : undefined,
    placeholderData: keepPreviousData,
  });

  const resources = query.data ?? [];
  const stats = isDefault
    ? {
        total: resources.length,
        completed: resources.filter((item) => item.completed).length,
        bookmarked: resources.filter((item) => item.bookmarked).length,
      }
    : initialStats;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["resources"] });
  };

  const update = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Pick<ResourceRow, "bookmarked" | "completed">>;
    }) =>
      apiFetch(`/api/v1/resources/${id}`, {
        method: "PATCH",
        ...jsonBody(patch),
      }),
    onSuccess: refresh,
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/resources/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Resource removed");
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "In library", value: stats.total, color: "var(--primary)" },
          { label: "Completed", value: stats.completed, color: "var(--success)" },
          { label: "Bookmarked", value: stats.bookmarked, color: "var(--accent)" },
        ].map((item) => (
          <Card
            key={item.label}
            padding="sm"
            className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-2xs text-muted sm:text-xs">{item.label}</span>
            <span className="text-lg font-semibold sm:text-xl" style={{ color: item.color }}>
              {item.value}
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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search resources…"
              className="pl-9"
              aria-label="Search resources"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:shrink-0">
            <Select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="w-full sm:w-32"
              aria-label="Filter type"
            >
              <option value="all">All types</option>
              {Object.entries(resourceTypeMeta).map(([slug, meta]) => (
                <option key={slug} value={slug}>
                  {meta.label}
                </option>
              ))}
            </Select>
            <Select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="w-full sm:w-32"
              aria-label="Filter level"
            >
              <option value="all">All levels</option>
              {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <div className="col-span-2 grid grid-cols-2 gap-2 sm:contents">
              <Button
                variant={bookmarkedOnly ? "primary" : "secondary"}
                onClick={() => setBookmarkedOnly((value) => !value)}
                className="w-full sm:w-auto"
              >
                <Bookmark /> Bookmarked
              </Button>
              <AddResourceDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                onCreated={refresh}
                triggerClassName="w-full sm:w-auto"
              />
            </div>
          </div>
        </div>

        {query.isLoading ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-36 animate-pulse rounded-2xl bg-[var(--primary-soft)]" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Library className="h-5 w-5" />}
              title="Your library is empty"
              description="Save books, courses, podcasts, PDFs and notes you actually plan to use."
              action={
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus /> Add a resource
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {resources.map((resource) => {
              const meta = resourceTypeMeta[resource.type] ?? resourceTypeMeta.website;
              const Icon = meta.icon;
              return (
                <div
                  key={resource.id}
                  className={cn(
                    "group flex flex-col rounded-2xl border border-[var(--card-border)] bg-[var(--card-solid)] p-4 transition-colors duration-200 ease-brand hover:border-[var(--card-border-strong)]",
                    resource.completed && "opacity-70",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl"
                      style={{
                        background: `color-mix(in srgb, ${meta.color} 15%, transparent)`,
                        color: meta.color,
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() =>
                          update.mutate({
                            id: resource.id,
                            patch: { bookmarked: !resource.bookmarked },
                          })
                        }
                        aria-label={
                          resource.bookmarked ? "Remove bookmark" : "Bookmark resource"
                        }
                        className={resource.bookmarked ? "text-[var(--accent)]" : ""}
                      >
                        {resource.bookmarked ? (
                          <BookmarkCheck className="h-4 w-4" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="iconSm"
                        className="text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                        onClick={() => {
                          if (window.confirm(`Delete “${resource.title}”?`)) {
                            remove.mutate(resource.id);
                          }
                        }}
                        aria-label={`Delete ${resource.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <Badge tone="outline">{meta.label}</Badge>
                    <Badge
                      tone="outline"
                      style={{
                        color: levelMeta[resource.level]?.color,
                        borderColor: levelMeta[resource.level]?.color,
                      }}
                    >
                      {resource.level}
                    </Badge>
                    <span className="text-2xs text-muted">{resource.category}</span>
                  </div>

                  <h3 className="mt-2 line-clamp-2 text-sm font-semibold">
                    {resource.title}
                  </h3>
                  {resource.description ? (
                    <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted">
                      {resource.description}
                    </p>
                  ) : null}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <button
                      onClick={() =>
                        update.mutate({
                          id: resource.id,
                          patch: { completed: !resource.completed },
                        })
                      }
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                        resource.completed
                          ? "text-[var(--success)]"
                          : "text-muted hover:text-foreground",
                      )}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {resource.completed ? "Completed" : "Mark complete"}
                    </button>
                    {resource.url ? (
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex items-center justify-between border-t border-[var(--card-border)] px-4 py-3 text-2xs text-muted">
          <span>{resources.length} resources shown</span>
          <span>{query.isFetching ? "Refreshing…" : "Saved in PostgreSQL"}</span>
        </div>
      </Card>
    </div>
  );
}

function AddResourceDialog({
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
      type: "website",
      url: "",
      level: "A1",
      category: "General",
      bookmarked: true,
    },
    onSubmit: async ({ value }) => {
      await apiFetch("/api/v1/resources", {
        method: "POST",
        ...jsonBody({
          ...value,
          url: value.url || null,
        }),
      });
      toast.success("Resource added");
      form.reset();
      onOpenChange(false);
      onCreated();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className={triggerClassName}>
          <Plus /> Add resource
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a resource</DialogTitle>
          <DialogDescription>
            Save something useful now; decide later whether it earns a place in
            your week.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit().catch((error) => {
              toast.error(
                error instanceof Error ? error.message : "Check the form.",
              );
            });
          }}
        >
          <form.Field
            name="title"
            validators={{ onChange: z.string().min(1, "Give it a title.") }}
          >
            {(field) => (
              <div>
                <Label htmlFor="resource-title">Title</Label>
                <Input
                  id="resource-title"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Easy German podcast"
                />
                {field.state.meta.errors.length ? (
                  <p className="mt-1 text-xs text-[var(--danger)]">
                    {String(
                      field.state.meta.errors[0]?.message ??
                        field.state.meta.errors[0],
                    )}
                  </p>
                ) : null}
              </div>
            )}
          </form.Field>
          <form.Field name="description">
            {(field) => (
              <div>
                <Label htmlFor="resource-description">Description</Label>
                <Textarea
                  id="resource-description"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="min-h-16"
                  placeholder="Why is this useful?"
                />
              </div>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="type">
              {(field) => (
                <div>
                  <Label htmlFor="resource-type">Type</Label>
                  <Select
                    id="resource-type"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {Object.entries(resourceTypeMeta).map(([slug, meta]) => (
                      <option key={slug} value={slug}>
                        {meta.label}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="level">
              {(field) => (
                <div>
                  <Label htmlFor="resource-level">Level</Label>
                  <Select
                    id="resource-level"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="category">
              {(field) => (
                <div>
                  <Label htmlFor="resource-category">Category</Label>
                  <Input
                    id="resource-category"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Listening"
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="url">
              {(field) => (
                <div>
                  <Label htmlFor="resource-url">URL</Label>
                  <Input
                    id="resource-url"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="https://…"
                  />
                </div>
              )}
            </form.Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" loading={isSubmitting}>
                  <Plus /> Save resource
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
