import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CalendarCheck2,
  CheckCircle2,
  GraduationCap,
  Layers3,
  Map,
  Sparkles,
  Timer,
} from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { getSession } from "@/lib/auth-server";

const features = [
  {
    icon: Map,
    title: "A real A1–C1 roadmap",
    body: "Modules, lessons and checkpoints that unlock as you progress — not an endless playlist.",
    tone: "var(--primary)",
  },
  {
    icon: Brain,
    title: "FSRS flashcards",
    body: "A modern spaced-repetition scheduler adapts every review to your actual retention.",
    tone: "var(--accent)",
  },
  {
    icon: CalendarCheck2,
    title: "Planner that respects your day",
    body: "Schedule tasks by minutes, drag your week into shape and keep an honest daily goal.",
    tone: "var(--info)",
  },
  {
    icon: BarChart3,
    title: "Analytics from real records",
    body: "Every minute, task and review is stored in PostgreSQL and turned into useful trends.",
    tone: "var(--success)",
  },
  {
    icon: GraduationCap,
    title: "Grammar with context",
    body: "Clear German explanations, examples, common mistakes and practice for every topic.",
    tone: "var(--cat-grammar)",
  },
  {
    icon: Timer,
    title: "Focus timer",
    body: "Start a session, pause when life happens, and let every finished minute count.",
    tone: "var(--cat-listening)",
  },
];

export default async function LandingPage() {
  const session = await getSession();

  return (
    <div className="relative overflow-hidden">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">
            Features
          </a>
          <a href="#roadmap" className="transition-colors hover:text-foreground">
            Roadmap
          </a>
          <a href="#method" className="transition-colors hover:text-foreground">
            Method
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Start free</Link>
              </Button>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20">
          <div className="animate-fade-up">
            <Badge tone="primary" className="mb-5">
              <Sparkles className="h-3 w-3" />
              A calmer way to learn German
            </Badge>
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-6xl">
              From <span className="gradient-text">„Hallo“</span> to fluent —
              with a plan that actually holds.
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              DeutschPlan combines a CEFR roadmap, daily planning, FSRS
              flashcards, grammar practice and honest analytics in one premium
              workspace. Learn less randomly. Progress more visibly.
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
                Real PostgreSQL data
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                FSRS-6 scheduling
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                Light & dark
              </span>
            </div>
          </div>

          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-[var(--primary)] opacity-20 blur-3xl" />
            <div className="absolute -right-4 bottom-2 h-44 w-44 rounded-full bg-[var(--accent)] opacity-20 blur-3xl" />
            <div className="glass-strong aurora-ring relative rounded-3xl p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                    Today · A1
                  </p>
                  <p className="mt-1 text-sm font-semibold">Guten Morgen, Rahat</p>
                </div>
                <Badge tone="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                  6-day streak
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                  { label: "Focus", value: "42m", color: "var(--primary)" },
                  { label: "Due cards", value: "18", color: "var(--accent)" },
                  { label: "Tasks", value: "3/5", color: "var(--info)" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_55%,transparent)] p-3"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      {stat.label}
                    </p>
                    <p
                      className="mt-1 text-lg font-semibold"
                      style={{ color: stat.color }}
                    >
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  { title: "Review 20 flashcards", meta: "Vocabulary · 8 min", done: true },
                  { title: "Grammar: accusative case", meta: "Grammar · 25 min", done: false },
                  { title: "Listening: Im Café", meta: "Listening · 15 min", done: false },
                ].map((task) => (
                  <div
                    key={task.title}
                    className="flex items-center gap-3 rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_48%,transparent)] px-3 py-2.5"
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                        task.done
                          ? "border-transparent bg-[var(--success)] text-white"
                          : "border-[var(--card-border-strong)]"
                      }`}
                    >
                      {task.done ? <CheckCircle2 className="h-3 w-3" /> : null}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[13px] font-medium ${
                          task.done ? "text-muted line-through" : ""
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-[10px] text-muted">{task.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-[var(--primary-soft)] p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[var(--primary)]">
                    Weekly goal
                  </span>
                  <span className="text-muted">148 / 245 min</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]">
                  <div className="h-full w-[60%] rounded-full bg-[var(--primary)]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              Everything in one place
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Built like a serious study system, designed to feel quiet.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              No confetti loops or fake progress bars. Every number on your
              dashboard comes from something you actually did.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="animate-fade-up p-6">
                  <div
                    className="grid h-11 w-11 place-items-center rounded-xl"
                    style={{
                      background: `color-mix(in srgb, ${feature.tone} 14%, transparent)`,
                      color: feature.tone,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-[15px] font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {feature.body}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="roadmap" className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="glass overflow-hidden rounded-3xl p-6 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <Badge tone="accent" className="mb-4">
                  <Layers3 className="h-3 w-3" />
                  The CEFR path
                </Badge>
                <h2 className="text-balance text-3xl font-semibold tracking-tight">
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
              <div className="space-y-3">
                {[
                  { code: "A1", name: "Beginner", progress: 62, color: "var(--level-a1)" },
                  { code: "A2", name: "Elementary", progress: 18, color: "var(--level-a2)" },
                  { code: "B1", name: "Intermediate", progress: 4, color: "var(--level-b1)" },
                  { code: "B2", name: "Upper intermediate", progress: 0, color: "var(--level-b2)" },
                  { code: "C1", name: "Advanced", progress: 0, color: "var(--level-c1)" },
                ].map((level) => (
                  <div
                    key={level.code}
                    className="rounded-2xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_42%,transparent)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-8 w-8 place-items-center rounded-lg text-xs font-semibold"
                          style={{
                            background: `color-mix(in srgb, ${level.color} 16%, transparent)`,
                            color: level.color,
                          }}
                        >
                          {level.code}
                        </span>
                        <p className="text-sm font-medium">{level.name}</p>
                      </div>
                      <span className="text-xs text-muted">{level.progress}%</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--muted)_14%,transparent)]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${level.progress}%`, background: level.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="method" className="mx-auto w-full max-w-4xl px-5 py-20 text-center sm:px-8">
          <BookOpen className="mx-auto h-8 w-8 text-[var(--primary)]" />
          <h2 className="mt-6 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Start with 30 honest minutes a day.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Your plan will not promise fluency in a week. It will show you what
            to do today, remember what you learned yesterday, and make the
            evidence visible.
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
            Demo: <span className="font-medium text-foreground">demo@deutschplan.app</span>{" "}
            / <span className="font-medium text-foreground">DeutschPlan123!</span>
          </p>
        </section>
      </main>

      <footer className="border-t border-[var(--card-border)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-muted sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} DeutschPlan. Built for steady progress.</p>
          <div className="flex items-center gap-4">
            <span>Next.js · PostgreSQL · Better Auth · FSRS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
