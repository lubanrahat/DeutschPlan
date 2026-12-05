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

import {
  CategoryDonut,
  DailyMinutesChart,
  MasteryRadial,
  MonthlyComparisonChart,
  VocabularyGrowthChart,
} from "@/components/charts";
import {
  Badge,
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
import { getAnalyticsData } from "@/server/services/analytics";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const session = await requireSession();
  const data = await getAnalyticsData(session.user.id, 30);
  if (!data) {
    return (
      <div className="text-sm text-muted">
        Analytics become available after your first session.
      </div>
    );
  }

  const categoryData = Object.entries(data.categories).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: value.minutes,
  }));
  const activeToday = data.daily[data.daily.length - 1];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fortschritt"
        title="Analytics"
        description="Everything on this page is computed from your study sessions, completed tasks, vocabulary reviews and grammar progress. No static demo numbers."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Study time"
          value={formatMinutes(data.totals.studyMinutes)}
          hint={`${data.totals.sessions} completed sessions`}
          icon={<Clock3 />}
          tone="primary"
        />
        <StatCard
          label="Current streak"
          value={`${data.streak.currentStreak} days`}
          hint={`Longest ${data.streak.longestStreak} days`}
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
            value: `${data.activeDays}/${30}`,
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
                Minutes studied and cards reviewed over the last 30 days.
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

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr_0.8fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Six-month trend</CardTitle>
              <CardDescription>Minutes and reviews by month.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MonthlyComparisonChart data={data.months} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Vocabulary growth</CardTitle>
              <CardDescription>Total words in your collection.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <VocabularyGrowthChart data={data.vocabularyGrowth} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Mastery estimate</CardTitle>
              <CardDescription>
                Lessons, grammar and retention combined.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MasteryRadial value={data.totals.estimatedMastery} />
            <div className="mt-2 space-y-2">
              {data.perLevel.map((level) => (
                <div key={level.code}>
                  <div className="mb-1 flex items-center justify-between text-[10px]">
                    <span className="font-medium">
                      {level.code} · {level.name}
                    </span>
                    <span className="text-muted">
                      {level.completed}/{level.total}
                    </span>
                  </div>
                  <Progress
                    value={level.progress}
                    className="h-1"
                    indicatorClassName="bg-[linear-gradient(90deg,var(--primary),var(--accent))]"
                  />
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
          <div className="flex gap-1 overflow-x-auto pb-2">
            {Array.from({ length: 13 }, (_, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {data.heatmap
                  .slice(weekIndex * 7, weekIndex * 7 + 7)
                  .map((day) => {
                    const intensity = Math.min(1, day.minutes / 60);
                    return (
                      <div
                        key={day.date}
                        title={`${day.date}: ${day.minutes} min, ${day.tasks} tasks, ${day.reviews} reviews`}
                        className="h-3.5 w-3.5 rounded-[3px] border border-[var(--card-border)]"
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
            <span>Today: {activeToday?.minutes ?? 0} min</span>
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
                    <p className="text-[10px] text-muted">
                      {level.completed}/{level.total} lessons
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold">{level.progress}%</span>
              </div>
              <Progress value={level.progress} className="mt-3 h-1.5" />
            </Card>
          );
        })}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <BarChart3 className="h-3 w-3" />
        Recomputed on every visit from PostgreSQL — no cached demo values.
      </p>
    </div>
  );
}
