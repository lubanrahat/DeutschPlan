"use client";

import { useForm } from "@tanstack/react-form";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import Papa from "papaparse";
import { useRef, useState } from "react";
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
import { articleColor, levelMeta } from "@/lib/constants";
import { apiFetch, apiFetchPage, jsonBody } from "@/lib/fetcher";
import { cn, relativeDueLabel } from "@/lib/utils";

export type VocabularyRow = {
  id: string;
  german: string;
  english: string;
  bengali: string | null;
  article: string | null;
  plural: string | null;
  wordType: string;
  exampleDe: string | null;
  exampleEn: string | null;
  pronunciation: string | null;
  level: string;
  topic: string;
  difficulty: number;
  status: string;
  timesReviewed: number;
  timesCorrect: number;
  nextReviewAt: string | Date | null;
  createdAt: string | Date;
};

const wordTypes = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "preposition",
  "pronoun",
  "conjunction",
  "phrase",
  "other",
];

const PAGE_SIZE = 12;

export function VocabularyManager({
  initialWords,
  initialTopics,
  initialTotal,
}: {
  initialWords: VocabularyRow[];
  initialTopics: string[];
  initialTotal: number;
}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [status, setStatus] = useState("all");
  const [topic, setTopic] = useState("all");
  const [dueOnly, setDueOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const params = new URLSearchParams({
    pageSize: String(PAGE_SIZE),
    page: String(page),
    sort: "createdAt",
    order: "desc",
  });
  if (search) params.set("search", search);
  if (level !== "all") params.set("level", level);
  if (status !== "all") params.set("status", status);
  if (topic !== "all") params.set("topic", topic);
  if (dueOnly) params.set("due", "true");

  const isDefault =
    page === 1 &&
    !search &&
    level === "all" &&
    status === "all" &&
    topic === "all" &&
    !dueOnly;

  const query = useQuery({
    queryKey: ["vocabulary", { search, level, status, topic, dueOnly, page }],
    queryFn: () =>
      apiFetchPage<VocabularyRow[]>(`/api/v1/vocabulary?${params.toString()}`),
    initialData: isDefault
      ? {
          data: initialWords,
          meta: {
            page: 1,
            pageSize: PAGE_SIZE,
            total: initialTotal,
            totalPages: Math.max(1, Math.ceil(initialTotal / PAGE_SIZE)),
          },
        }
      : undefined,
    placeholderData: keepPreviousData,
  });

  const words = query.data?.data ?? [];
  const total = query.data?.meta.total ?? words.length;
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);
  const firstShown = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(page * PAGE_SIZE, total);
  const topics = Array.from(
    new Set([...initialTopics, ...words.map((word) => word.topic)]),
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["vocabulary"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["flashcards"] });
  };

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/vocabulary/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Word removed");
      if (words.length === 1 && page > 1) setPage((value) => value - 1);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const importCsv = useMutation({
    mutationFn: (rows: Record<string, unknown>[]) =>
      apiFetch<{ imported: number; skipped: number }>("/api/v1/vocabulary/import", {
        method: "POST",
        ...jsonBody({ rows }),
      }),
    onSuccess: (result) => {
      toast.success(
        `Imported ${result.imported} words${result.skipped ? `, skipped ${result.skipped} duplicates` : ""}`,
      );
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function handleFile(file: File) {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        const rows = results.data
          .map((row) => ({
            german: row.german ?? row.German ?? "",
            english: row.english ?? row.English ?? "",
            bengali: row.bengali || undefined,
            article: ["der", "die", "das"].includes(row.article) ? row.article : undefined,
            plural: row.plural || undefined,
            wordType: wordTypes.includes(row.wordType) ? row.wordType : undefined,
            exampleDe: row.exampleDe || undefined,
            exampleEn: row.exampleEn || undefined,
            pronunciation: row.pronunciation || undefined,
            level: ["A1", "A2", "B1", "B2", "C1"].includes(row.level) ? row.level : undefined,
            topic: row.topic || undefined,
            difficulty: row.difficulty ? Number(row.difficulty) : undefined,
          }))
          .filter((row) => row.german && row.english);
        if (rows.length === 0) {
          toast.error("No valid rows found. Check the German and English columns.");
          return;
        }
        importCsv.mutate(rows);
      },
      error: () => toast.error("Could not read that CSV file."),
    });
  }

  return (
    <div className="space-y-5">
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
              placeholder="Search words…"
              className="pl-9"
              aria-label="Search German, English or Bengali vocabulary"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:shrink-0">
            <Select value={level} onChange={(event) => {
                setLevel(event.target.value);
                setPage(1);
              }} className="w-full sm:w-28" aria-label="Filter level">
              <option value="all">All levels</option>
              {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
            <Select value={topic} onChange={(event) => {
                setTopic(event.target.value);
                setPage(1);
              }} className="w-full sm:w-36" aria-label="Filter topic">
              <option value="all">All topics</option>
              {topics.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
            <Select value={status} onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }} className="w-full sm:w-32" aria-label="Filter status">
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="learning">Learning</option>
              <option value="reviewing">Reviewing</option>
              <option value="mastered">Mastered</option>
            </Select>
            <Button
              variant={dueOnly ? "primary" : "secondary"}
              onClick={() => {
                setDueOnly((value) => !value);
                setPage(1);
              }}
              className="w-full sm:w-auto"
            >
              Due only
            </Button>
            <div className="col-span-2 grid grid-cols-3 gap-2 sm:contents">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handleFile(file);
                  event.target.value = "";
                }}
              />
              <Button
                variant="secondary"
                onClick={() => fileRef.current?.click()}
                loading={importCsv.isPending}
                className="w-full sm:w-auto"
              >
                <Upload /> Import
              </Button>
              <Button asChild variant="secondary" className="w-full sm:w-auto">
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/api/v1/vocabulary/export">
                  <Download /> Export
                </a>
              </Button>
              <AddWordDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                topics={topics}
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
        ) : words.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No words here yet"
              description="Add a word manually or import a CSV with german and english columns."
              action={
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus /> Add your first word
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {words.map((word) => {
              const due =
                !word.nextReviewAt || new Date(word.nextReviewAt) <= new Date();
              return (
                <div
                  key={word.id}
                  className="group relative flex flex-col rounded-2xl border border-[var(--card-border)] bg-[var(--card-solid)] p-4 transition-colors duration-200 ease-brand hover:border-[var(--card-border-strong)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        {word.article ? (
                          <span
                            className="text-xs font-semibold"
                            style={{ color: articleColor(word.article) }}
                          >
                            {word.article}
                          </span>
                        ) : null}
                        <h3 className="truncate text-base font-semibold">{word.german}</h3>
                      </div>
                      <p className="truncate text-xs text-muted">{word.english}</p>
                      {word.bengali ? (
                        <p className="mt-0.5 truncate text-xs text-muted-soft">{word.bengali}</p>
                      ) : null}
                    </div>
                    <Badge tone={due ? "accent" : "neutral"} className="shrink-0">
                      {due ? "Due" : "Scheduled"}
                    </Badge>
                  </div>

                  {word.plural ? (
                    <p className="mt-2 text-xs text-muted">
                      Plural: <span className="text-foreground/80">{word.plural}</span>
                    </p>
                  ) : null}
                  {word.exampleDe ? (
                    <p className="mt-2 line-clamp-2 text-xs italic leading-relaxed text-muted">
                      „{word.exampleDe}“
                    </p>
                  ) : null}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-2xs text-muted">
                    <Badge tone="outline">
                      {levelMeta[word.level]?.label ?? word.level}
                    </Badge>
                    <span>{word.topic}</span>
                    <span>·</span>
                    <span>{word.timesReviewed} reviews</span>
                    {word.pronunciation ? (
                      <span className="inline-flex items-center gap-1">
                        <Volume2 className="h-3 w-3" />
                        {word.pronunciation}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[var(--card-border)] pt-2">
                    <span
                      className={cn(
                        "text-2xs",
                        due ? "font-medium text-[var(--accent)]" : "text-muted",
                      )}
                    >
                      {relativeDueLabel(word.nextReviewAt)}
                    </span>
                    <Button
                      variant="ghost"
                      size="iconSm"
                      className="text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      onClick={() => {
                        if (window.confirm(`Delete “${word.german}”?`)) {
                          remove.mutate(word.id);
                        }
                      }}
                      aria-label={`Delete ${word.german}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--card-border)] px-4 py-3 text-2xs text-muted">
          <span>
            {total === 0
              ? "No words"
              : `Showing ${firstShown}–${lastShown} of ${total}`}
            {query.isFetching ? " · refreshing…" : ""}
          </span>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="iconSm"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-1 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="iconSm"
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
                disabled={page >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <span>{dueOnly ? "Filtering due words" : "All vocabulary"}</span>
          )}
        </div>
      </Card>
    </div>
  );
}

function AddWordDialog({
  open,
  onOpenChange,
  topics,
  onCreated,
  triggerClassName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topics: string[];
  onCreated: () => void;
  triggerClassName?: string;
}) {
  const form = useForm({
    defaultValues: {
      german: "",
      english: "",
      bengali: "",
      article: "",
      plural: "",
      wordType: "noun",
      exampleDe: "",
      level: "A1",
      topic: "Everyday life",
      difficulty: 2,
    },
    onSubmit: async ({ value }) => {
      await apiFetch("/api/v1/vocabulary", {
        method: "POST",
        ...jsonBody({
          ...value,
          article: value.article || null,
          difficulty: Number(value.difficulty),
        }),
      });
      toast.success("Word added to your deck");
      form.reset();
      onOpenChange(false);
      onCreated();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className={triggerClassName}>
          <Plus /> Add word
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a word</DialogTitle>
          <DialogDescription>
            Learn nouns with their article — your future self will thank you.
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
          <div className="grid gap-3 sm:grid-cols-[90px_1fr]">
            <form.Field name="article">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Article</Label>
                  <Select
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    <option value="">—</option>
                    <option value="der">der</option>
                    <option value="die">die</option>
                    <option value="das">das</option>
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field
              name="german"
              validators={{ onChange: z.string().min(1, "Enter the German word.") }}
            >
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>German</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Wohnung"
                  />
                  {field.state.meta.errors.length ? (
                    <p className="mt-1 text-xs text-[var(--danger)]">
                      {String(field.state.meta.errors[0]?.message ?? field.state.meta.errors[0])}
                    </p>
                  ) : null}
                </div>
              )}
            </form.Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <form.Field
              name="english"
              validators={{ onChange: z.string().min(1, "Enter the translation.") }}
            >
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>English</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="flat / apartment"
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="bengali">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Bengali (optional)</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="অ্যাপার্টমেন্ট"
                  />
                </div>
              )}
            </form.Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <form.Field name="plural">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Plural</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="die Wohnungen"
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="wordType">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Type</Label>
                  <Select
                    id={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    {wordTypes.map((item) => (
                      <option key={item} value={item}>{item}</option>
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
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <form.Field name="topic">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Topic</Label>
                  <Input
                    id={field.name}
                    list="vocab-topics"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                  <datalist id="vocab-topics">
                    {topics.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>
              )}
            </form.Field>
            <form.Field name="difficulty">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>Difficulty (1–5)</Label>
                  <Input
                    id={field.name}
                    type="number"
                    min={1}
                    max={5}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                  />
                </div>
              )}
            </form.Field>
          </div>
          <form.Field name="exampleDe">
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Example sentence</Label>
                <Textarea
                  id={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Die Wohnung ist klein, aber gemütlich."
                  className="min-h-16"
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
                  <Plus /> Add to deck
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
