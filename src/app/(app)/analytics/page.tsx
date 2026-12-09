import type { Metadata } from "next";
import {
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  Flame,
  Gauge,
  Layers3,
  Target,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

import {
  CategoryDonut,
  DailyMinutesChart,
  MasteryRadial,
  MonthlyComparisonChart,
  VocabularyGrowthChart,
} from "@/components/charts";
import { ConsistencyHeatmap } from "@/components/consistency-heatmap";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
  Progress,
  StatCard,
} from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { levelMeta } from "@/lib/constants";
import { formatMinutes } from "@/lib/utils";
import { getAnalyticsData } from "@/server/services/analytics";

export const metadata: Metadata = { title: "Analytics" };

const RANGE_DAYS = 30;

export default async function AnalyticsPage() {
  const session = await requireSession();
  const data = await getAnalyticsData(session.user.id, RANGE_DAYS);

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Fortschritt"
          title="Analytics"
          description="Every number here is computed from your own study sessions, tasks and reviews."
        />
        <Card>
          <EmptyState
            icon={<BarChart3 className="h-5 w-5" />}
            title="No analytics yet"
            description="Finish a focus session or complete a grammar topic and this page fills in from your own data."
            action={
              <Button asChild>
                <Link href="/practice">Start practising</Link>
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const categoryData = Object.entries(data.categories).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: value.minutes,
  }));

  const monthMinutes = data.months.reduce(
    (sum, month) => sum + month.minutes,
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fortschritt"
        title="Analytics"
        description="Everything on this page is computed from your study sessions, completed tasks, vocabulary reviews and grammar progress. No static demo numbers."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Study time"
          value={formatMinutes(data.totals.studyMinutes)}
          hint={`${data.totals.sessions} completed sessions`}
          icon={<Clock3 />}
          tone="primary"
        />
        <StatCard
          label="Current streak"
          value={`${data.streak.currentStreak} ${data.streak.currentStreak === 1 ? "day" : "days"}`}
          hint={`Longest ${data.streak.longestStreak} ${data.streak.longestStreak === 1 ? "day" : "days"}`}
          icon={<Flame />}
          tone="accent"
        />
        <StatCard
          label="Retention"
          value={`${data.totals.retention}%`}
          hint={`${data.totals.reviews} reviews in 180 days`}
          icon={<Brain />}
          tone="info"
        />
        <StatCard
          label="Estimated mastery"
          value={`${data.totals.estimatedMastery}%`}
          hint={`${data.totals.lessonsCompleted} lessons complete`}
          icon={<Gauge />}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Tasks completed",
            value: data.totals.tasksCompleted,
            hint: `${data.totals.pendingTasks} pending · ${data.totals.overdueTasks} overdue`,
            icon: <CheckCircle2 />,
            tone: "success" as const,
          },
          {
            label: "Vocabulary",
            value: data.totals.vocabulary,
            hint: `${data.totals.vocabularyMastered} mastered`,
            icon: <BookOpen />,
            tone: "primary" as const,
          },
          {
            label: "Grammar",
            value: `${data.totals.grammarCompleted}/${data.totals.grammarTotal}`,
            hint: "Topics completed",
            icon: <Layers3 />,
            tone: "accent" as const,
          },
          {
            label: "Active days",
            value: `${data.activeDays}/${RANGE_DAYS}`,
            hint: `${data.consistency}% consistency`,
            icon: <Target />,
            tone: "info" as const,
          },
        ].map((item) => (
          <StatCard
            key={item.label}
            label={item.label}
            value={item.value}
            hint={item.hint}
            icon={item.icon}
            tone={item.tone}
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Daily rhythm</CardTitle>
              <CardDescription>
                Minutes studied and cards reviewed over the last {RANGE_DAYS} days.
              </CardDescription>
            </div>
            <Badge tone="primary">
              <TrendingUp className="h-3 w-3" />
              {data.week.changePercent > 0 ? "+" : ""}
              {data.week.changePercent}% vs last week
            </Badge>
          </CardHeader>
          <CardContent>
            <DailyMinutesChart data={data.daily} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Where the time goes</CardTitle>
              <CardDescription>Completed minutes by category.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryDonut data={categoryData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr_0.9fr]">
        <Card className="flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Six-month trend</CardTitle>
              <CardDescription>Minutes and reviews by month.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            <div className="min-h-[200px] flex-1">
              <MonthlyComparisonChart data={data.months} height="100%" />
            </div>
            <p className="mt-4 border-t border-[var(--card-border)] pt-3 text-2xs text-muted">
              {formatMinutes(monthMinutes)} across {data.months.length} months
            </p>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Vocabulary growth</CardTitle>
              <CardDescription>Total words in your collection.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            <div className="min-h-[200px] flex-1">
              <VocabularyGrowthChart data={data.vocabularyGrowth} height="100%" />
            </div>
            <p className="mt-4 border-t border-[var(--card-border)] pt-3 text-2xs text-muted">
              {data.totals.vocabulary} words ·{" "}
              {data.totals.vocabularyMastered} mastered
            </p>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Mastery estimate</CardTitle>
              <CardDescription>
                Lessons, grammar and retention combined.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            <MasteryRadial value={data.totals.estimatedMastery} />
            <div className="mt-3 space-y-2">
              {data.perLevel.map((level) => (
                <div key={level.code}>
                  <div className="mb-1 flex items-center justify-between text-2xs">
                    <span className="font-medium">
                      {level.code} · {level.name}
                    </span>
                    <span className="tabular-nums text-muted">
                      {level.completed}/{level.total}
                    </span>
                  </div>
                  <Progress value={level.progress} className="h-1" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Consistency map</CardTitle>
            <CardDescription>
              91 days of activity. Darker squares mean more focused time.
            </CardDescription>
          </div>
          <Badge tone="success">
            <Flame className="h-3 w-3" /> {data.activeDays} active days
          </Badge>
        </CardHeader>
        <CardContent>
          <ConsistencyHeatmap
            days={data.heatmap}
            activeDays={data.activeDays}
            consistency={data.consistency}
            currentStreak={data.streak.currentStreak}
            longestStreak={data.streak.longestStreak}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.perLevel.map((level) => {
          const meta = levelMeta[level.code];
          return (
            <Card key={level.code} padding="sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg text-xs font-semibold"
                    style={{
                      background: `color-mix(in srgb, ${meta.color} 16%, transparent)`,
                      color: meta.color,
                    }}
                  >
                    {level.code}
                  </span>
                  <div>
                    <p className="text-xs font-semibold">{level.name}</p>
                    <p className="text-2xs text-muted">
                      {level.completed}/{level.total} lessons
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {level.progress}%
                </span>
              </div>
              <Progress value={level.progress} className="mt-3 h-1.5" />
            </Card>
          );
        })}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-2xs text-muted">
        <BarChart3 className="h-3 w-3" />
        Recomputed on every visit from PostgreSQL — no cached demo values.
      </p>
    </div>
  );
}
