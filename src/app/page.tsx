import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Layers3,
  Lock,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";
import { FlashcardDemo } from "@/components/landing/flashcard-demo";
import { HeroDemo } from "@/components/landing/hero-demo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge, Button } from "@/components/ui/primitives";
import { getSession } from "@/lib/auth-server";
import { cn } from "@/lib/utils";

const modules = [
  { title: "First steps", meta: "5 lessons · complete", state: "done" },
  { title: "Everyday objects", meta: "3 of 5 lessons", state: "active" },
  { title: "People and family", meta: "5 lessons", state: "next" },
  { title: "Food and drink", meta: "6 lessons", state: "locked" },
  { title: "City and transport", meta: "5 lessons", state: "locked" },
] as const;

const week = [
  { day: "Mon", minutes: 35 },
  { day: "Tue", minutes: 40 },
  { day: "Wed", minutes: 0 },
  { day: "Thu", minutes: 25 },
  { day: "Fri", minutes: 48 },
  { day: "Sat", minutes: 0 },
  { day: "Sun", minutes: 0 },
];

const heatmap = [
  1, 2, 0, 3, 2, 1, 0, 2, 3, 2, 1, 0, 3, 2, 1, 1, 0, 2, 3, 2, 1, 0, 3, 2, 2,
  1, 0, 3,
];

const levels = [
  {
    code: "A1",
    name: "Beginner",
    tagline: "Build your first German sentences",
    progress: 62,
    color: "var(--level-a1)",
  },
  {
    code: "A2",
    name: "Elementary",
    tagline: "Connect ideas and handle daily life",
    progress: 18,
    color: "var(--level-a2)",
  },
  {
    code: "B1",
    name: "Intermediate",
    tagline: "Speak with growing independence",
    progress: 4,
    color: "var(--level-b1)",
  },
  {
    code: "B2",
    name: "Upper intermediate",
    tagline: "Discuss complex topics with confidence",
    progress: 0,
    color: "var(--level-b2)",
  },
  {
    code: "C1",
    name: "Advanced",
    tagline: "Use German with precision and nuance",
    progress: 0,
    color: "var(--level-c1)",
  },
];

const steps = [
  {
    index: "01",
    title: "Plan the day",
    body: "Tasks are measured in minutes, so a Tuesday that falls apart is a Tuesday you can re-plan — not a streak you lose.",
  },
  {
    index: "02",
    title: "Practice what is due",
    body: "Flashcards, grammar and listening are scheduled by FSRS-6, so review time goes to the cards you are about to forget.",
  },
  {
    index: "03",
    title: "Prove it with records",
    body: "Analytics are recomputed from your own sessions, task history and review log. Nothing is cached, and nothing is invented.",
  },
];

export default async function LandingPage() {
  const session = await getSession();

  return (
    <div className="relative overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--card-solid)] focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--card-border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Brand href="/" compact className="min-[380px]:hidden" />
          <Brand href="/" className="hidden min-[380px]:flex" />
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm text-muted md:flex"
          >
            <a
              href="#product"
              className="transition-colors hover:text-foreground"
            >
              Product
            </a>
            <a
              href="#roadmap"
              className="transition-colors hover:text-foreground"
            >
              Roadmap
            </a>
            <a
              href="#method"
              className="transition-colors hover:text-foreground"
            >
              Method
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {session ? (
              <Button asChild size="sm">
                <Link href="/dashboard">
                  <span className="hidden min-[380px]:inline">
                    Open dashboard
                  </span>
                  <span className="min-[380px]:hidden">Dashboard</span>
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex"
                >
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register">Start free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero: the product frame is the argument, not a screenshot. */}
        <section className="mx-auto w-full max-w-6xl px-5 pb-12 pt-12 sm:px-8 sm:pb-16 lg:pb-24 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 xl:gap-12">
            <div className="animate-fade-up">
              <Badge tone="primary">
                <Sparkles className="h-3 w-3" />
                A calmer way to learn German
              </Badge>
              <h1 className="mt-5 text-balance text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.045em] sm:text-[3.5rem] lg:text-[3.55rem] xl:text-[4rem]">
                From <span className="text-[var(--primary)]">„Hallo“</span> to
                fluent — with a plan that actually holds.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
                DeutschPlan combines a CEFR roadmap, daily planning, FSRS
                flashcards, grammar practice and honest analytics in one
                premium workspace. Learn less randomly. Progress more visibly.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href={session ? "/dashboard" : "/register"}>
                    {session ? "Continue learning" : "Create your plan"}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/login">Try the demo account</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                  Real PostgreSQL records
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                  FSRS-6 scheduling
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                  Light &amp; dark
                </span>
              </div>
            </div>

            <div className="animate-fade-up [animation-delay:120ms] lg:-mr-8 xl:-mr-12">
              <HeroDemo />
            </div>
          </div>
        </section>

        {/* Bento: four real surfaces, one object, one principle. */}
        <section
          id="product"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.22em] text-primary">
                One workspace
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                A serious study system, composed to feel quiet.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Roadmap, planner, cards and analytics share the same records —
                so nothing you do disappears into a separate app.
              </p>
            </div>
            <p className="hidden max-w-[15rem] text-xs leading-relaxed text-muted sm:block">
              Six parts of the workspace, in the order you meet them after
              signing in.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:auto-rows-[minmax(240px,auto)] lg:grid-cols-12">
            <Tile className="sm:col-span-2 lg:col-span-7 lg:row-span-2">
              <Eyebrow index="01">Roadmap</Eyebrow>
              <h3 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                A path, not an endless playlist.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                Modules, lessons and checkpoints unlock in order — and the
                roadmap remembers the exact lesson you stopped on.
              </p>

              <div className="mt-auto pt-6">
                <div className="-mb-5 -mr-5 overflow-hidden rounded-tl-2xl border-l border-t border-[var(--card-border)] bg-[var(--background-elevated)] sm:-mb-6 sm:-mr-6">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold"
                          style={{
                            background:
                              "color-mix(in srgb, var(--level-a1) 13%, transparent)",
                            color: "var(--level-a1)",
                          }}
                        >
                          A1
                        </span>
                        <div>
                          <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
                            Beginner
                          </p>
                          <p className="text-sm font-semibold">62% complete</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-2xs font-semibold text-[var(--primary)]">
                        In progress
                      </span>
                    </div>

                    <div
                      className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--muted)_14%,transparent)]"
                      role="img"
                      aria-label="A1 roadmap 62 percent complete"
                    >
                      <div
                        className="h-full w-[62%] rounded-full"
                        style={{ background: "var(--level-a1)" }}
                      />
                    </div>

                    <div className="mt-4 space-y-2">
                      {modules.map((module) => {
                        const done = module.state === "done";
                        const active = module.state === "active";
                        const locked = module.state === "locked";

                        return (
                          <div
                            key={module.title}
                            className={cn(
                              "flex items-center gap-3 rounded-xl border px-3 py-2.5",
                              active
                                ? "border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[var(--primary-soft)]"
                                : "border-[var(--card-border)] bg-[var(--card-solid)]",
                            )}
                          >
                            <span
                              className={cn(
                                "grid h-6 w-6 shrink-0 place-items-center rounded-lg",
                                done
                                  ? "bg-[var(--success-soft)] text-[var(--success)]"
                                  : active
                                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                                    : "bg-[color-mix(in_srgb,var(--muted)_10%,transparent)] text-muted",
                              )}
                            >
                              {done ? (
                                <Check className="h-3 w-3" strokeWidth={3} />
                              ) : locked ? (
                                <Lock className="h-3 w-3" />
                              ) : (
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={cn(
                                  "truncate text-sm font-medium",
                                  locked && "text-muted",
                                )}
                              >
                                {module.title}
                              </p>
                              <p className="text-2xs text-muted">
                                {module.meta}
                              </p>
                            </div>
                            {active ? (
                              <span className="flex shrink-0 items-center gap-1 rounded-md bg-[var(--card-solid)] px-2 py-1 text-2xs font-semibold text-[var(--primary)] shadow-sm">
                                <span className="hidden min-[360px]:inline">
                                  Continue
                                </span>
                                <ArrowRight className="h-3 w-3 min-[360px]:hidden" />
                              </span>
                            ) : module.state === "next" ? (
                              <span className="shrink-0 text-2xs text-muted">
                                Next
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--card-border)] pt-3 text-2xs text-muted">
                      <span>6 modules · 31 lessons</span>
                      <span className="font-medium text-foreground">
                        A2 unlocks at 100%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Tile>

            <Tile className="lg:col-span-5">
              <Eyebrow index="02">Flashcards</Eyebrow>
              <h3 className="mt-3 text-base font-semibold tracking-tight">
                FSRS-6, not fixed boxes.
              </h3>
              <FlashcardDemo />
            </Tile>

            <Tile className="lg:col-span-5">
              <Eyebrow index="03">Planner</Eyebrow>
              <h3 className="mt-3 text-base font-semibold tracking-tight">
                Your week, in minutes.
              </h3>

              <div className="mt-auto pt-5" aria-hidden="true">
                <div className="flex items-end justify-between gap-2 text-2xs text-muted">
                  <span>This week</span>
                  <span className="font-medium tabular-nums text-foreground">
                    148 min
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1.5">
                  {week.map((day, index) => {
                    const today = index === 4;
                    return (
                      <div key={day.day} className="flex flex-col items-center">
                        <div className="flex h-12 w-full items-end rounded-md bg-[color-mix(in_srgb,var(--muted)_8%,transparent)]">
                          <span
                            className={cn(
                              "w-full rounded-md",
                              today
                                ? "bg-[var(--primary)]"
                                : "bg-[color-mix(in_srgb,var(--primary)_40%,transparent)]",
                            )}
                            style={{
                              height: `${Math.max(
                                6,
                                Math.round((day.minutes / 48) * 100),
                              )}%`,
                            }}
                          />
                        </div>
                        <span
                          className={cn(
                            "mt-1.5 text-2xs",
                            today
                              ? "font-semibold text-[var(--primary)]"
                              : "text-muted",
                          )}
                        >
                          {day.day}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-1.5">
                  {[
                    { time: "19:00", title: "Grammar: accusative case", min: "25" },
                    { time: "20:00", title: "Review 20 flashcards", min: "10" },
                  ].map((item) => (
                    <div
                      key={item.time}
                      className="flex items-center gap-2.5 rounded-lg border border-[var(--card-border)] bg-[var(--background-elevated)] px-2.5 py-1.5"
                    >
                      <span className="text-2xs font-semibold tabular-nums text-muted">
                        {item.time}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs">
                        {item.title}
                      </span>
                      <span className="shrink-0 rounded bg-[var(--primary-soft)] px-1.5 py-0.5 text-2xs font-medium text-[var(--primary)]">
                        {item.min}m
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Tile>

            <Tile className="lg:col-span-4">
              <Eyebrow index="04">Analytics</Eyebrow>
              <h3 className="mt-3 text-base font-semibold tracking-tight">
                Evidence, not vibes.
              </h3>

              <div className="mt-auto pt-5" aria-hidden="true">
                <div className="grid grid-flow-col grid-rows-4 gap-1">
                  {heatmap.map((level, index) => (
                    <span
                      key={index}
                      className="aspect-square rounded-[3px]"
                      style={{
                        background:
                          level === 0
                            ? "color-mix(in srgb, var(--muted) 10%, transparent)"
                            : `color-mix(in srgb, var(--primary) ${
                                level * 24
                              }%, transparent)`,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-2xs text-muted">
                  <span>Last 4 weeks</span>
                  <span className="font-medium tabular-nums text-foreground">
                    148 min this week
                  </span>
                </div>
                <p className="mt-2 text-2xs leading-relaxed text-muted">
                  Recomputed on every visit from your own records.
                </p>
              </div>
            </Tile>

            <Tile className="lg:col-span-4">
              <Eyebrow index="05">Grammar</Eyebrow>
              <h3 className="mt-3 text-base font-semibold tracking-tight">
                Rules with context.
              </h3>

              <div className="mt-auto pt-5">
                <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--background-elevated)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted">
                      Accusative case
                    </span>
                    <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-2xs font-semibold text-[var(--success)]">
                      Correct
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-medium" aria-hidden="true">
                    Ich trinke{" "}
                    <span className="rounded bg-[var(--primary-soft)] px-1 py-0.5 font-semibold text-[var(--primary)]">
                      den
                    </span>{" "}
                    Kaffee.
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden="true">
                    {["der", "den", "dem"].map((option) => (
                      <span
                        key={option}
                        className={cn(
                          "rounded-lg border px-2 py-1.5 text-center text-xs",
                          option === "den"
                            ? "border-transparent bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]"
                            : "border-[var(--card-border)] bg-[var(--card-solid)] text-muted",
                        )}
                      >
                        {option}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-2xs leading-relaxed text-muted">
                    Kaffee is masculine and the direct object, so the article
                    becomes <span className="font-medium text-foreground">den</span>.
                  </p>
                </div>
              </div>
            </Tile>

            <Tile className="sm:col-span-2 lg:col-span-4">
              <Eyebrow index="06">Principle</Eyebrow>
              <blockquote className="mt-4 text-lg font-medium leading-snug tracking-tight sm:text-xl">
                “No confetti. No fake progress. Just the next honest step.”
              </blockquote>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Every number is computed from something you actually did.
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                {[
                  "Next.js 16",
                  "PostgreSQL",
                  "Better Auth",
                  "FSRS-6",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-[var(--card-border)] bg-[var(--background-elevated)] px-2 py-1 font-mono text-2xs text-muted"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </Tile>
          </div>
        </section>

        {/* Roadmap: one connected track, not five identical cards. */}
        <section
          id="roadmap"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="rounded-3xl border border-[var(--card-border)] bg-[var(--card-solid)] p-6 sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
              <div>
                <Badge tone="accent">
                  <Layers3 className="h-3 w-3" />
                  The CEFR path
                </Badge>
                <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight">
                  One clear next step, at every level.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  A1 foundations, A2 fluency, B1 independence and beyond. Each
                  module has lessons, practice, grammar and review — and your
                  roadmap remembers exactly where you stopped.
                </p>
                <Button asChild className="mt-6" variant="secondary">
                  <Link href="/roadmap">
                    Explore the roadmap <ArrowRight />
                  </Link>
                </Button>
              </div>

              <div>
                <p className="mb-1 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Demo account · A1 in progress
                </p>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-6 left-[7px] top-6 w-px bg-[var(--card-border)]"
                  />
                  <ol>
                    {levels.map((level) => (
                      <li
                        key={level.code}
                        className="relative border-b border-[var(--card-border)] py-4 pl-9 last:border-b-0"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute left-0 top-[1.45rem] z-10 grid h-3.5 w-3.5 place-items-center rounded-full border bg-[var(--card-solid)]",
                            level.progress > 0
                              ? "border-[var(--primary)]"
                              : "border-[var(--card-border-strong)]",
                          )}
                        >
                          {level.progress > 0 ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                          ) : null}
                        </span>

                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <div className="flex items-baseline gap-3">
                            <span
                              className="text-base font-semibold tracking-tight"
                              style={{ color: level.color }}
                            >
                              {level.code}
                            </span>
                            <span className="text-sm font-medium">
                              {level.name}
                            </span>
                          </div>
                          <span className="text-xs tabular-nums text-muted">
                            {level.progress > 0
                              ? `${level.progress}%`
                              : "Not started"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {level.tagline}
                        </p>
                        <div
                          className="mt-2 h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--muted)_12%,transparent)]"
                          role="progressbar"
                          aria-valuenow={level.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${level.code} progress`}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${level.progress}%`,
                              background: level.color,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Method: open editorial layout, deliberately not another card grid. */}
        <section
          id="method"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <BookOpen className="h-5 w-5" />
              </span>
              <h2 className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Start with 30 honest minutes a day.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                Your plan will not promise fluency in a week. It will show you
                what to do today, remember what you learned yesterday, and make
                the evidence visible.
              </p>
            </div>

            <ol className="divide-y divide-[var(--card-border)] border-y border-[var(--card-border)]">
              {steps.map((step) => (
                <li
                  key={step.index}
                  className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr] sm:gap-5"
                >
                  <span className="pt-0.5 font-mono text-xs text-[var(--accent-ink)]">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="rounded-3xl border border-[var(--card-border-strong)] bg-[var(--card-solid)] px-6 py-12 text-center shadow-[0_30px_70px_-48px_rgba(var(--shadow-color),0.55)] sm:px-10 sm:py-16">
            <div className="mx-auto max-w-2xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.22em] text-primary">
                A1 → C1
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                The next honest step is already on the roadmap.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Create your free account and your first week is ready in
                minutes — or open the demo account and look around first.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg">
                  <Link href={session ? "/dashboard" : "/register"}>
                    {session ? "Open your dashboard" : "Create your free account"}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted">
                Demo:{" "}
                <span className="font-medium text-foreground">
                  demo@deutschplan.app
                </span>{" "}
                /{" "}
                <span className="font-medium text-foreground">
                  DeutschPlan123!
                </span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--card-border)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-muted sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} DeutschPlan. Built for steady progress.</p>
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="#product" className="transition-colors hover:text-foreground">
              Product
            </a>
            <a href="#roadmap" className="transition-colors hover:text-foreground">
              Roadmap
            </a>
            <a href="#method" className="transition-colors hover:text-foreground">
              Method
            </a>
            <span className="hidden text-muted-soft sm:inline">·</span>
            <span>Next.js · PostgreSQL · Better Auth · FSRS</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Tile({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--card-border)] bg-[var(--card-solid)] p-5 shadow-[0_24px_60px_-48px_rgba(var(--shadow-color),0.5)] transition-colors duration-300 hover:border-[var(--card-border-strong)] sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Eyebrow({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <p className="flex items-center gap-2 text-2xs font-semibold uppercase tracking-[0.2em] text-muted">
      <span className="text-[var(--accent-ink)]">{index}</span>
      <span aria-hidden="true" className="h-px w-4 bg-[var(--card-border-strong)]" />
      {children}
    </p>
  );
}
