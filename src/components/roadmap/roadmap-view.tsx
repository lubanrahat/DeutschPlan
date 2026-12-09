"use client";

import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Layers3,
  PlayCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge, Button, Card, Progress } from "@/components/ui/primitives";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { levelMeta } from "@/lib/constants";
import { cn, formatMinutes } from "@/lib/utils";

export type RoadmapLesson = {
  id: string;
  title: string;
  titleDe: string | null;
  summary: string;
  type: string;
  estimatedMinutes: number;
  status: string;
  mastery: number;
};

export type RoadmapModule = {
  id: string;
  title: string;
  titleDe: string | null;
  description: string;
  estimatedMinutes: number;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  lessons: RoadmapLesson[];
};

export type RoadmapLevel = {
  id: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  estimatedHours: number;
  progress: number;
  estimatedMastery: number;
  completedLessons: number;
  totalLessons: number;
  isCurrent: boolean;
  modules: RoadmapModule[];
};

export function RoadmapView({
  levels,
  currentLevel,
  nextLesson,
}: {
  levels: RoadmapLevel[];
  currentLevel: string;
  nextLesson: RoadmapLesson | null;
}) {
  const router = useRouter();
  const current = levels.find((level) => level.code === currentLevel) ?? levels[0];
  const [activeCode, setActiveCode] = useState(current?.code ?? "A1");

  const activeLevel = levels.find((level) => level.code === activeCode) ?? current;

  const firstOpenModule = useMemo(() => {
    return (
      activeLevel?.modules.find((module) =>
        module.lessons.some((lesson) => lesson.status !== "completed"),
      )?.id ??
      activeLevel?.modules[0]?.id ??
      ""
    );
  }, [activeLevel]);

  const [openModules, setOpenModules] = useState<string[]>([firstOpenModule]);

  const progress = useMutation({
    mutationFn: ({
      lessonId,
      status,
    }: {
      lessonId: string;
      status: "in_progress" | "completed";
    }) =>
      apiFetch(`/api/v1/roadmap/lessons/${lessonId}/progress`, {
        method: "PATCH",
        ...jsonBody({ status, mastery: status === "completed" ? 100 : 40 }),
      }),
    onSuccess: (_data, variables) => {
      toast.success(
        variables.status === "completed" ? "Lesson completed" : "Lesson started",
      );
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const addTask = useMutation({
    mutationFn: (lessonId: string) =>
      apiFetch(`/api/v1/roadmap/lessons/${lessonId}/task`, {
        method: "POST",
        ...jsonBody({
          scheduledDate: new Date().toISOString().slice(0, 10),
        }),
      }),
    onSuccess: () => {
      toast.success("Added to today's plan");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!activeLevel) return null;

  return (
    <div className="space-y-6">
      {nextLesson ? (
        <Card variant="strong" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
                Continue where you stopped
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">
                {nextLesson.title}
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                {nextLesson.summary}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3 w-3" />
                  {formatMinutes(nextLesson.estimatedMinutes)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  {nextLesson.type}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              onClick={() =>
                progress.mutate({
                  lessonId: nextLesson.id,
                  status: "in_progress",
                })
              }
              loading={progress.isPending}
              variant="secondary"
            >
              <PlayCircle /> Start
            </Button>
            <Button
              onClick={() =>
                progress.mutate({
                  lessonId: nextLesson.id,
                  status: "completed",
                })
              }
              loading={progress.isPending}
            >
              <CheckCircle2 /> Mark complete
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {levels.map((level) => {
          const meta = levelMeta[level.code];
          const active = level.code === activeCode;
          return (
            <button
              key={level.id}
              onClick={() => {
                setActiveCode(level.code);
                const first = level.modules.find((module) =>
                  module.lessons.some((lesson) => lesson.status !== "completed"),
                );
                setOpenModules([first?.id ?? level.modules[0]?.id ?? ""]);
              }}
              className={cn(
                "rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-200 ease-brand",
                active
                  ? "border-[var(--primary)] bg-[var(--primary-soft)] shadow-[0_18px_40px_-30px_var(--primary)]"
                  : "border-[var(--card-border)] bg-[var(--card-solid)] hover:border-[var(--card-border-strong)]",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid h-8 w-8 place-items-center rounded-lg text-xs font-semibold"
                  style={{
                    background: `color-mix(in srgb, ${meta.color} 16%, transparent)`,
                    color: meta.color,
                  }}
                >
                  {level.code}
                </span>
                {level.isCurrent ? <Badge tone="primary">Current</Badge> : null}
              </div>
              <p className="mt-3 text-sm font-semibold">{level.name}</p>
              <p className="mt-0.5 line-clamp-2 min-h-8 text-xs leading-4 text-muted">
                {level.tagline}
              </p>
              <div className="mt-3 flex items-center justify-between text-2xs text-muted">
                <span>
                  {level.completedLessons}/{level.totalLessons} lessons
                </span>
                <span>{level.progress}%</span>
              </div>
              <Progress value={level.progress} className="mt-1.5 h-1.5" />
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden" padding="none">
        <div className="border-b border-[var(--card-border)] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone="outline"
                  style={{
                    color: levelMeta[activeLevel.code]?.color,
                    borderColor: levelMeta[activeLevel.code]?.color,
                  }}
                >
                  {activeLevel.code} · {activeLevel.name}
                </Badge>
                <Badge tone="neutral">
                  ~{activeLevel.estimatedHours}h of guided study
                </Badge>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
                {activeLevel.description}
              </p>
            </div>
            <div className="w-full max-w-48">
              <div className="mb-1.5 flex items-center justify-between text-2xs">
                <span className="text-muted">Level progress</span>
                <span className="font-medium">{activeLevel.progress}%</span>
              </div>
              <Progress value={activeLevel.progress} />
              <p className="mt-1.5 text-2xs text-muted">
                Mastery estimate {activeLevel.estimatedMastery}%
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[var(--card-border)]">
          {activeLevel.modules.map((module, moduleIndex) => {
            const open = openModules.includes(module.id);
            return (
              <div key={module.id}>
                <button
                  onClick={() =>
                    setOpenModules((value) =>
                      value.includes(module.id)
                        ? value.filter((id) => id !== module.id)
                        : [...value, module.id],
                    )
                  }
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[color-mix(in_srgb,var(--primary-soft)_28%,transparent)]"
                  aria-expanded={open}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--muted)_10%,transparent)] text-xs font-semibold text-muted">
                    {String(moduleIndex + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">{module.title}</p>
                      {module.completedLessons === module.totalLessons &&
                      module.totalLessons > 0 ? (
                        <Badge tone="success">
                          <CheckCircle2 className="h-3 w-3" /> Done
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                      {module.description}
                    </p>
                  </div>
                  <div className="hidden items-center gap-3 sm:flex">
                    <div className="w-28">
                      <Progress value={module.progress} className="h-1.5" />
                    </div>
                    <span className="w-12 text-right text-2xs text-muted">
                      {module.completedLessons}/{module.totalLessons}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted transition-transform",
                      open && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2 px-5 pb-5 sm:pl-[4.5rem]">
                        {module.lessons.length === 0 ? (
                          <p className="text-xs text-muted">
                            No lessons in this module yet.
                          </p>
                        ) : (
                          module.lessons.map((lesson) => {
                            const completed = lesson.status === "completed";
                            const learning = lesson.status === "in_progress";
                            return (
                              <div
                                key={lesson.id}
                                className="flex items-center gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--background-elevated)] px-3 py-2.5"
                              >
                                {completed ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                                ) : learning ? (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                                ) : (
                                  <Circle className="h-4 w-4 shrink-0 text-muted-soft" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      "line-clamp-2 text-sm font-medium leading-snug sm:line-clamp-1",
                                      completed && "text-muted line-through",
                                    )}
                                  >
                                    {lesson.title}
                                  </p>
                                  <p className="truncate text-2xs text-muted">
                                    {lesson.titleDe ? `${lesson.titleDe} · ` : ""}
                                    <span className="hidden sm:inline">
                                      {lesson.type} ·{" "}
                                    </span>
                                    {formatMinutes(lesson.estimatedMinutes)}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                  {!completed ? (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="iconSm"
                                        onClick={() =>
                                          progress.mutate({
                                            lessonId: lesson.id,
                                            status: "in_progress",
                                          })
                                        }
                                        aria-label={`Start ${lesson.title}`}
                                      >
                                        <PlayCircle className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() =>
                                          progress.mutate({
                                            lessonId: lesson.id,
                                            status: "completed",
                                          })
                                        }
                                        aria-label={`Mark ${lesson.title} complete`}
                                        className="gap-0 px-2.5 sm:gap-2 sm:px-3"
                                      >
                                        <CheckCircle2 />
                                        <span className="hidden sm:inline">
                                          Complete
                                        </span>
                                      </Button>
                                    </>
                                  ) : (
                                    <span className="hidden sm:inline-flex">
                                      <Badge tone="success">
                                        Mastery {lesson.mastery}%
                                      </Badge>
                                    </span>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="iconSm"
                                    onClick={() => addTask.mutate(lesson.id)}
                                    aria-label={`Add ${lesson.title} to plan`}
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
          {activeLevel.modules.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-muted">
              <Layers3 className="mx-auto mb-3 h-6 w-6" />
              Modules for this level are being prepared.
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
