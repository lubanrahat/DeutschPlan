import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  GraduationCap,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";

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
import { listGrammarTopics } from "@/server/services/grammar";

export const metadata: Metadata = { title: "Grammar" };

export default async function GrammarPage() {
  const session = await requireSession();
  const topics = await listGrammarTopics(session.user.id);

  const levels = ["A1", "A2", "B1", "B2", "C1"] as const;
  const completed = topics.filter((topic) => topic.status === "completed").length;
  const learning = topics.filter((topic) => topic.status === "learning").length;
  const averageMastery = topics.length
    ? Math.round(
        topics.reduce((sum, topic) => sum + (topic.mastery ?? 0), 0) /
          topics.length,
      )
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Grammatik"
        title="Grammar"
        description="Clear explanations in German, English and Bengali, with examples, common mistakes and practice. Mark a topic complete when it actually sticks."
        actions={
          <Button asChild variant="secondary">
            <Link href="/tasks">
              <GraduationCap /> Add grammar task
            </Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Topics completed"
          value={`${completed}/${topics.length}`}
          hint={`${learning} currently learning`}
          icon={<CheckCircle2 />}
          tone="success"
        />
        <StatCard
          label="Average mastery"
          value={`${averageMastery}%`}
          hint="Across completed exercises"
          icon={<GraduationCap />}
          tone="primary"
        />
        <StatCard
          label="Exercise accuracy"
          value={`${
            topics.reduce((sum, topic) => sum + topic.exercisesCompleted, 0) > 0
              ? Math.round(
                  (topics.reduce((sum, topic) => sum + topic.exercisesCorrect, 0) /
                    topics.reduce((sum, topic) => sum + topic.exercisesCompleted, 0)) *
                    100,
                )
              : 0
          }%`}
          hint="From your recorded attempts"
          icon={<PlayCircle />}
          tone="accent"
        />
      </div>

      <div className="space-y-8">
        {levels.map((level) => {
          const levelTopics = topics.filter((topic) => topic.level === level);
          if (levelTopics.length === 0) return null;
          const meta = levelMeta[level];
          const levelCompleted = levelTopics.filter(
            (topic) => topic.status === "completed",
          ).length;
          return (
            <section key={level}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg text-xs font-semibold"
                    style={{
                      background: `color-mix(in srgb, ${meta.color} 16%, transparent)`,
                      color: meta.color,
                    }}
                  >
                    {level}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">{meta.name}</h2>
                    <p className="text-[11px] text-muted">
                      {levelCompleted}/{levelTopics.length} topics complete
                    </p>
                  </div>
                </div>
                <div className="w-full max-w-40">
                  <Progress
                    value={Math.round((levelCompleted / levelTopics.length) * 100)}
                    className="h-1.5"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {levelTopics.map((topic) => {
                  const status = topic.status ?? "not_started";
                  return (
                    <Link key={topic.id} href={`/grammar/${topic.slug}`} className="group">
                      <Card className="h-full transition-[border-color,box-shadow,transform] duration-200 ease-brand group-hover:-translate-y-0.5 group-hover:border-[var(--card-border-strong)]">
                        <CardHeader>
                          <div>
                            <div className="mb-2 flex items-center gap-2">
                              {status === "completed" ? (
                                <Badge tone="success">
                                  <CheckCircle2 className="h-3 w-3" /> Complete
                                </Badge>
                              ) : status === "learning" ? (
                                <Badge tone="accent">Learning</Badge>
                              ) : (
                                <Badge tone="neutral">
                                  <Circle className="h-2.5 w-2.5" /> Not started
                                </Badge>
                              )}
                            </div>
                            <CardTitle>{topic.title}</CardTitle>
                            <CardDescription className="mt-1 line-clamp-2">
                              {topic.summary}
                            </CardDescription>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between text-[10px] text-muted">
                            <span>Mastery</span>
                            <span>{topic.mastery ?? 0}%</span>
                          </div>
                          <Progress value={topic.mastery ?? 0} className="mt-1.5 h-1.5" />
                          <p className="mt-3 text-[10px] text-muted">
                            {topic.exercisesCompleted} exercises attempted ·{" "}
                            {topic.exercisesCorrect} correct
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
