import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Languages,
  MessageSquareQuote,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GrammarPractice } from "@/components/grammar/grammar-practice";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
} from "@/components/ui/primitives";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HttpError } from "@/lib/api";
import { requireSession } from "@/lib/auth-server";
import { levelMeta } from "@/lib/constants";
import { getGrammarTopic } from "@/server/services/grammar";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) };
}

export default async function GrammarTopicPage({ params }: Props) {
  const session = await requireSession();
  const { slug } = await params;

  let topic: Awaited<ReturnType<typeof getGrammarTopic>>;
  try {
    topic = await getGrammarTopic(session.user.id, slug);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  const meta = levelMeta[topic.level];

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
          <Link href="/grammar">
            <ArrowLeft /> All grammar
          </Link>
        </Button>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone="outline"
                style={{ color: meta?.color, borderColor: meta?.color }}
              >
                {topic.level} · {meta?.name}
              </Badge>
              <Badge
                tone={
                  topic.progress.status === "completed"
                    ? "success"
                    : topic.progress.status === "learning"
                      ? "accent"
                      : "neutral"
                }
              >
                {topic.progress.status.replace("_", " ")}
              </Badge>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {topic.title}
            </h1>
            <p className="mt-1 text-sm text-muted">{topic.titleDe}</p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              {topic.summary}
            </p>
          </div>
          <Card padding="sm" className="w-full max-w-56">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">Mastery</span>
              <span className="font-semibold">{topic.progress.mastery}%</span>
            </div>
            <Progress value={topic.progress.mastery} className="mt-2 h-1.5" />
            <p className="mt-2 text-[10px] text-muted">
              {topic.progress.exercisesCompleted} attempts ·{" "}
              {topic.progress.exercisesCorrect} correct
            </p>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-[var(--primary)]" />
              Explanation
            </CardTitle>
            <p className="mt-1 text-xs text-muted">
              Read in the language that makes the rule click.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="de">
            <TabsList>
              <TabsTrigger value="de">Deutsch</TabsTrigger>
              <TabsTrigger value="en">English</TabsTrigger>
              {topic.explanationBn ? (
                <TabsTrigger value="bn">বাংলা</TabsTrigger>
              ) : null}
            </TabsList>
            <TabsContent value="de">
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                {topic.explanationDe}
              </p>
            </TabsContent>
            <TabsContent value="en">
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                {topic.explanationEn}
              </p>
            </TabsContent>
            {topic.explanationBn ? (
              <TabsContent value="bn">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                  {topic.explanationBn}
                </p>
              </TabsContent>
            ) : null}
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquareQuote className="h-4 w-4 text-[var(--info)]" />
              Examples
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topic.examples.map((example, index) => (
              <div
                key={`${example.de}-${index}`}
                className="rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--card-solid)_42%,transparent)] p-3"
              >
                <p className="text-sm font-medium">{example.de}</p>
                <p className="mt-0.5 text-xs text-muted">{example.en}</p>
                {example.note ? (
                  <p className="mt-1 text-[10px] text-[var(--primary)]">
                    {example.note}
                  </p>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--accent)]" />
              Common mistakes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topic.commonMistakes.length ? (
              topic.commonMistakes.map((mistake, index) => (
                <div
                  key={`${mistake.wrong}-${index}`}
                  className="rounded-xl border border-[var(--card-border)] p-3"
                >
                  <p className="text-xs text-[var(--danger)] line-through">
                    {mistake.wrong}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--success)]">
                    <CheckCircle2 className="h-3 w-3" />
                    {mistake.right}
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted">
                    {mistake.why}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted">No common mistakes recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <GrammarPractice
        slug={topic.slug}
        exercises={topic.exercises}
        initialCompleted={topic.progress.exercisesCompleted}
        initialCorrect={topic.progress.exercisesCorrect}
        initialStatus={topic.progress.status}
      />

      {(topic.relatedTasks.length > 0 || topic.relatedVocabulary.length > 0) ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {topic.relatedTasks.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Linked tasks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {topic.relatedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2"
                  >
                    <span className="text-sm">{task.title}</span>
                    <Badge tone="outline">{task.status.replace("_", " ")}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
          {topic.relatedVocabulary.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Related vocabulary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {(topic.relatedVocabulary as { id: string; german: string; english: string }[]).map((word) => (
                  <div
                    key={word.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--card-border)] px-3 py-2"
                  >
                    <span className="text-sm font-medium">{word.german}</span>
                    <span className="text-xs text-muted">{word.english}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      <p className="text-center text-[11px] text-muted">
        <BookOpen className="mr-1 inline h-3 w-3" />
        Tip: read the German explanation aloud before the practice.
      </p>
    </div>
  );
}
