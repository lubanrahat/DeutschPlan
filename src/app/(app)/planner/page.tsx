import type { Metadata } from "next";
import { CalendarCheck2, Clock3, ListTodo, Target } from "lucide-react";

import {
  PlannerBoard,
  type PlannerData,
} from "@/components/planner/planner-board";
import { PageHeader, StatCard } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { formatMinutes } from "@/lib/utils";
import { getPlannerWeek } from "@/server/services/profile";

export const metadata: Metadata = { title: "Planner" };

function mondayKey() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  const day = date.getDay();
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day));
  return date;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function key(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function PlannerPage() {
  const session = await requireSession();
  const monday = mondayKey();
  const weekStart = key(monday);
  const weekEnd = key(addDays(monday, 6));
  const data = await getPlannerWeek(session.user.id, weekStart, weekEnd);

  const planned = data.tasks.reduce(
    (sum, task) => sum + task.estimatedMinutes,
    0,
  );
  const done = data.tasks.filter((task) => task.status === "completed").length;
  const activeDays = new Set(data.tasks.map((task) => task.scheduledDate)).size;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Wochenplan"
        title="Plan your week"
        description="Schedule realistic work, set an honest daily goal, and move through the week without guesswork. Everything you add here appears in your tasks and analytics."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tasks this week"
          value={data.tasks.length}
          hint={`${done} completed`}
          icon={<ListTodo />}
          tone="primary"
        />
        <StatCard
          label="Planned time"
          value={formatMinutes(planned)}
          hint="Estimated, not guaranteed"
          icon={<Clock3 />}
          tone="accent"
        />
        <StatCard
          label="Active days"
          value={`${activeDays}/7`}
          hint="Days with at least one task"
          icon={<CalendarCheck2 />}
          tone="info"
        />
        <StatCard
          label="Daily goal"
          value={formatMinutes(data.dailyGoalMinutes)}
          hint="Editable per day"
          icon={<Target />}
          tone="success"
        />
      </div>

      <PlannerBoard
        initialData={data as PlannerData}
        initialWeekStart={weekStart}
        today={key(new Date())}
      />
    </div>
  );
}
