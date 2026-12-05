import type { Metadata } from "next";

import { CalendarView } from "@/components/calendar/calendar-view";
import type { PlannerData } from "@/components/planner/planner-board";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { getPlannerWeek } from "@/server/services/profile";

export const metadata: Metadata = { title: "Calendar" };

function key(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function CalendarPage() {
  const session = await requireSession();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 12);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12);
  const data = await getPlannerWeek(
    session.user.id,
    key(monthStart),
    key(monthEnd),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Kalender"
        title="Study calendar"
        description="A month at a glance: scheduled tasks, completed minutes and the shape of your consistency. Select any day to inspect or finish its work."
      />
      <CalendarView
        initialData={data as PlannerData}
        initialMonthStart={key(monthStart)}
        today={key(now)}
      />
    </div>
  );
}
