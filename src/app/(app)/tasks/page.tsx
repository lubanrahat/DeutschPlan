import type { Metadata } from "next";

import { TaskManager, type TaskRow } from "@/components/tasks/task-manager";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { taskQuerySchema } from "@/lib/validation/schemas";
import { toDateKey } from "@/lib/utils";
import { listTasks } from "@/server/services/tasks";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const session = await requireSession();
  const query = taskQuerySchema.parse({ pageSize: "100" });
  const result = await listTasks(session.user.id, query);
  const today = toDateKey(new Date(), session.user.timezone ?? "UTC");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Execution"
        title="Tasks"
        description="A focused list, not a second job. Schedule what matters, finish it, and let the plan update itself."
      />
      <TaskManager initialTasks={result.rows as TaskRow[]} today={today} />
    </div>
  );
}
