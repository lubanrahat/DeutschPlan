import type { Metadata } from "next";
import { Compass, GraduationCap, Layers3, Target } from "lucide-react";

import {
  RoadmapView,
  type RoadmapLevel,
  type RoadmapLesson,
} from "@/components/roadmap/roadmap-view";
import { PageHeader, StatCard } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { levelMeta } from "@/lib/constants";
import { getRoadmap } from "@/server/services/roadmap";

export const metadata: Metadata = { title: "Roadmap" };

export default async function RoadmapPage() {
  const session = await requireSession();
  const roadmap = await getRoadmap(session.user.id);

  const levelsWithMastery = roadmap.levels.filter(
    (level) => level.estimatedMastery > 0,
  );
  const totalMastery = levelsWithMastery.length
    ? Math.round(
        levelsWithMastery.reduce(
          (sum, level) => sum + level.estimatedMastery,
          0,
        ) / levelsWithMastery.length,
      )
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lernpfad"
        title="Your German roadmap"
        description="A structured CEFR path from first words to advanced fluency. Each level builds on the last — open a module, finish a lesson, and your position updates for real."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current level"
          value={`${roadmap.currentLevel} · ${levelMeta[roadmap.currentLevel]?.name ?? ""}`}
          hint="Set from your profile"
          icon={<Compass />}
          tone="primary"
        />
        <StatCard
          label="Lessons complete"
          value={`${roadmap.totals.completed}/${roadmap.totals.total}`}
          hint="Across all five levels"
          icon={<GraduationCap />}
          tone="success"
        />
        <StatCard
          label="Next lesson"
          value={roadmap.nextLesson?.title ?? "All caught up"}
          hint={
            roadmap.nextLesson
              ? `${roadmap.nextLesson.estimatedMinutes} min · ${roadmap.nextLesson.type}`
              : "Pick any lesson to continue"
          }
          icon={<Target />}
          tone="accent"
        />
        <StatCard
          label="Average mastery"
          value={`${totalMastery}%`}
          hint="From completed lesson records"
          icon={<Layers3 />}
          tone="info"
        />
      </div>

      <RoadmapView
        levels={roadmap.levels as RoadmapLevel[]}
        currentLevel={roadmap.currentLevel}
        nextLesson={roadmap.nextLesson as RoadmapLesson | null}
      />
    </div>
  );
}
