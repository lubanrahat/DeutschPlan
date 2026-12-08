import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CategoryDonut, WeeklyActivityChart } from "@/components/charts";
import { TodayTasks } from "@/components/dashboard/today-tasks";
import { StudyTimer } from "@/components/study-timer";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
  Progress,
  StatCard,
} from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { levelMeta } from "@/lib/constants";
import { formatMinutes } from "@/lib/utils";
import { getDashboardData } from "@/server/services/analytics";

export const metadata: Metadata = { title: "Dashboard" };

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

export default async function DashboardPage() {
  const session = await requireSession();
  const data = await getDashboardData(session.user.id);
  if (!data) redirect("/login");

  const firstName = data.profile.name.split(" ")[0];
  const goalPercent = Math.min(
    100,
    Math.round(
      (data.goal.completedMinutes / Math.max(1, data.goal.targetMinutes)) * 100,
    ),
  );
  const level = levelMeta[data.roadmap.currentLevel] ?? levelMeta.A1;
  const categoryData = Object.entries(data.categoryMinutes).map(
    ([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }),
  );

  const heatmapWeeks: (typeof data.heatmap)[] = [];
  for (let i = 0; i < data.heatmap.length; i += 7) {
    heatmapWeeks.push(data.heatmap.slice(i, i + 7));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
        title={`${greeting()}, ${firstName}.`}
        description="Here is your honest snapshot — what you finished, what is due, and the clearest next step."
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href="/planner">
                <CalendarDays /> Plan today
              </Link>
            </Button>
            <Button asChild>
              <Link href="/flashcards">
                Review {data.vocabStats.due} cards <ArrowRight />
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current streak"
          value={`${data.streak.currentStreak} days`}
          hint={`Longest ${data.streak.longestStreak} days`}
          icon={<Flame />}
          tone="accent"
        />
        <StatCard
          label="Focused today"
          value={formatMinutes(data.goal.completedMinutes)}
          hint={`${goalPercent}% of ${formatMinutes(data.goal.targetMinutes)} goal`}
          icon={<Timer />}
          tone="primary"
        />
        <StatCard
          label="Cards due"
          value={data.vocabStats.due}
          hint={`${data.vocabStats.retention}% retention · ${data.vocabStats.total} words`}
          icon={<Brain />}
          tone="info"
        />
        <StatCard
          label="A1 progress"
          value={`${data.roadmap.levels[0]?.progress ?? 0}%`}
          hint={`${data.roadmap.totals.completed}/${data.roadmap.totals.total} lessons complete`}
          icon={<GraduationCap />}
          tone="success"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader>
            <div>
              <CardTitle>Today&apos;s plan</CardTitle>
              <CardDescription>
                {data.todayTasks.length} scheduled ·{" "}
                {data.todayTasks.filter((task) => task.status === "completed").length}{" "}
                done
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/tasks">
                All tasks <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <TodayTasks
              tasks={data.todayTasks.map((task) => ({
                id: task.id,
                title: task.title,
                status: task.status,
                priority: task.priority,
                estimatedMinutes: task.estimatedMinutes,
                categorySlug: task.categorySlug,
                categoryLabel: task.categoryLabel,
              }))}
            />
          </CardContent>
          <div className="mt-5 border-t border-[var(--card-border)] pt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-muted">
                <Target className="h-3.5 w-3.5" />
                Daily goal
              </span>
              <span className="text-muted">
                {formatMinutes(data.goal.completedMinutes)} /{" "}
                {formatMinutes(data.goal.targetMinutes)}
              </span>
            </div>
            <Progress value={goalPercent} />
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Review queue</CardTitle>
                <CardDescription>
                  FSRS decides when each word returns.
                </CardDescription>
              </div>
              <Badge tone="accent">{data.vocabStats.due} due</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-[var(--primary-soft)] px-3 py-2.5">
                <div>
                  <p className="text-xs font-medium">Cards waiting</p>
                  <p className="text-[11px] text-muted">
                    {data.vocabStats.learning} in learning ·{" "}
                    {data.vocabStats.mastered} mastered
                  </p>
                </div>
                <p className="text-2xl font-semibold text-[var(--primary)]">
                  {data.vocabStats.due}
                </p>
              </div>
              <Button asChild className="w-full">
                <Link href="/flashcards">
                  Start review <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="secondary" className="w-full">
                <Link href="/vocabulary">
                  <BookOpen /> Open vocabulary
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Roadmap position</CardTitle>
                <CardDescription>
                  You are in {level.label} — {level.name}.
                </CardDescription>
              </div>
              <Badge tone="primary">{data.roadmap.currentLevel}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.roadmap.levels.map((item) => (
                <div key={item.code}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium">
                      {item.code} · {item.name}
                    </span>
                    <span className="text-muted">
                      {item.completedLessons}/{item.totalLessons}
                    </span>
                  </div>
                  <Progress value={item.progress} className="h-1.5" />
                </div>
              ))}
              <Button asChild variant="secondary" className="w-full">
                <Link href="/roadmap">
                  Continue {data.roadmap.nextLesson?.title ?? "the roadmap"}{" "}
                  <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>This week</CardTitle>
              <CardDescription>
                {formatMinutes(data.week.minutes)} of {formatMinutes(data.week.goal)} weekly goal
              </CardDescription>
            </div>
            <Badge tone="primary">
              <TrendingUp className="h-3 w-3" />
              {data.week.percent}%
            </Badge>
          </CardHeader>
          <CardContent>
            <WeeklyActivityChart data={data.week.days} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Where the time went</CardTitle>
              <CardDescription>Last 30 days of completed sessions.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryDonut data={categoryData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Consistency</CardTitle>
              <CardDescription>
                {data.consistency}% active over the last 30 days · 90-day view
              </CardDescription>
            </div>
            <Badge tone="success">
              <Sparkles className="h-3 w-3" />
              {data.heatmap.filter((day) => day.minutes > 0).length} active days
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="flex gap-1 overflow-x-auto pb-2">
              {heatmapWeeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day) => {
                    const intensity = Math.min(1, day.minutes / 60);
                    return (
                      <div
                        key={day.date}
                        title={`${day.date}: ${day.minutes} min`}
                        className="h-3 w-3 rounded-[3px] border border-[var(--card-border)]"
                        style={{
                          background:
                            day.minutes === 0
                              ? "color-mix(in srgb, var(--muted) 8%, transparent)"
                              : `color-mix(in srgb, var(--primary) ${25 + intensity * 70}%, transparent)`,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
              <span>90 days ago</span>
              <span className="flex items-center gap-1">
                Less
                {[0, 0.25, 0.5, 0.75, 1].map((value) => (
                  <span
                    key={value}
                    className="h-2.5 w-2.5 rounded-[2px]"
                    style={{
                      background:
                        value === 0
                          ? "color-mix(in srgb, var(--muted) 8%, transparent)"
                          : `color-mix(in srgb, var(--primary) ${25 + value * 70}%, transparent)`,
                    }}
                  />
                ))}
                More
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Focus session</CardTitle>
              <CardDescription>
                Every finished minute becomes real analytics.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <StudyTimer />
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/grammar"
                className="rounded-xl border border-[var(--card-border)] p-3 transition-colors hover:border-[var(--card-border-strong)]"
              >
                <GraduationCap className="h-4 w-4 text-[var(--cat-grammar)]" />
                <p className="mt-2 text-xs font-medium">Grammar</p>
                <p className="text-[10px] text-muted">
                  {data.grammarStats.completed}/{data.grammarStats.total} topics
                </p>
              </Link>
              <Link
                href="/analytics"
                className="rounded-xl border border-[var(--card-border)] p-3 transition-colors hover:border-[var(--card-border-strong)]"
              >
                <TrendingUp className="h-4 w-4 text-[var(--success)]" />
                <p className="mt-2 text-xs font-medium">Analytics</p>
                <p className="text-[10px] text-muted">See the full picture</p>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {data.upcomingTasks.length > 0 ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Coming up</CardTitle>
              <CardDescription>
                Scheduled after today — keep the week honest.
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/planner">
                Open planner <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--card-border)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{task.title}</p>
                    <p className="text-[10px] text-muted">
                      {task.scheduledDate} · {formatMinutes(task.estimatedMinutes)}
                    </p>
                  </div>
                  <Badge tone="outline">{task.categoryLabel ?? "Task"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
