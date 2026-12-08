"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Headphones,
  Mic,
  PenLine,
  RefreshCw,
  Sparkles,
  Timer,
  Volume2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { StudyTimer } from "@/components/study-timer";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { apiFetch, jsonBody } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

const tracks = [
  {
    id: "listening",
    label: "Listening",
    icon: Headphones,
    color: "var(--cat-listening)",
    description: "Train your ear with short, level-appropriate audio.",
  },
  {
    id: "speaking",
    label: "Speaking",
    icon: Mic,
    color: "var(--cat-speaking)",
    description: "Say it out loud before you feel ready.",
  },
  {
    id: "reading",
    label: "Reading",
    icon: Volume2,
    color: "var(--cat-reading)",
    description: "Build stamina with texts just above your level.",
  },
  {
    id: "writing",
    label: "Writing",
    icon: PenLine,
    color: "var(--cat-writing)",
    description: "Turn passive knowledge into sentences you own.",
  },
] as const;

const prompts: Record<string, Record<string, string[]>> = {
  listening: {
    A1: [
      "Listen to a 2-minute café dialogue. Write down every number and price you hear.",
      "Play a slow news clip twice. Note five nouns with their articles.",
      "Listen to a song chorus and transcribe the first two lines.",
    ],
    A2: [
      "Listen to a 5-minute podcast about daily routines and summarise it in three sentences.",
      "Watch a short recipe video and write the ingredients in German.",
      "Listen to a weather forecast and note tomorrow's plan for two cities.",
    ],
    B1: [
      "Listen to a 10-minute interview. Note the speaker's opinion and two reasons.",
      "Shadow a news segment for 5 minutes, pausing to repeat full sentences.",
      "Listen to a debate and list the arguments on both sides.",
    ],
    B2: [
      "Listen to a university lecture excerpt. Take notes in German only.",
      "Follow a panel discussion and summarise the disagreement in your own words.",
      "Transcribe 60 seconds of authentic speech, then check the transcript.",
    ],
    C1: [
      "Listen to a political interview and identify implicit assumptions.",
      "Shadow a native speaker for 10 minutes, matching rhythm and intonation.",
      "Take notes from a documentary and reconstruct the argument without replaying.",
    ],
  },
  speaking: {
    A1: [
      "Introduce yourself in five sentences, including where you live and what you do.",
      "Describe your room using three nouns, two colours and one preposition.",
      "Order a coffee and a pastry out loud, twice, without reading.",
    ],
    A2: [
      "Describe your last weekend in the past tense for 90 seconds.",
      "Explain your daily routine to an imaginary flatmate.",
      "Role-play asking for directions and repeating them back.",
    ],
    B1: [
      "Give a two-minute opinion on working from home.",
      "Describe a problem in your neighbourhood and propose a solution.",
      "Tell a short story using at least five connectors.",
    ],
    B2: [
      "Argue for and against a four-day work week for two minutes each.",
      "Summarise a news article aloud without notes.",
      "Explain a process from your work to a non-expert.",
    ],
    C1: [
      "Deliver a structured five-minute talk on a topic you care about.",
      "Paraphrase an abstract idea using no English loanwords.",
      "Debate a controversial policy and concede one counterpoint.",
    ],
  },
  reading: {
    A1: [
      "Read a short personal ad and underline every verb.",
      "Read a supermarket flyer and list five products with articles.",
      "Read a 100-word story and retell it in three sentences.",
    ],
    A2: [
      "Read a news brief and answer who, what, where and when.",
      "Read a recipe and rewrite the steps in your own words.",
      "Read a short blog post and note three new adjectives.",
    ],
    B1: [
      "Read an opinion piece and mark the thesis and supporting points.",
      "Read a 400-word article and summarise each paragraph in one line.",
      "Read a cultural review and note the writer's evaluation.",
    ],
    B2: [
      "Read an essay and map its argument structure.",
      "Compare two articles on the same topic and note framing differences.",
      "Read a literary excerpt and analyse the narrator's tone.",
    ],
    C1: [
      "Read a long-form feature and summarise it in 150 words.",
      "Identify rhetorical devices in a speech transcript.",
      "Read an academic abstract and restate its method and finding.",
    ],
  },
  writing: {
    A1: [
      "Write five sentences about your family using haben and sein.",
      "Write a 40-word message inviting a friend for coffee.",
      "Describe your favourite meal in three sentences.",
    ],
    A2: [
      "Write a short email asking for information about a course.",
      "Describe your last holiday in 80 words, past tense.",
      "Write a shopping list and a short note explaining it.",
    ],
    B1: [
      "Write a 150-word opinion on public transport in your city.",
      "Write a formal complaint email about a delayed delivery.",
      "Summarise a news story in 100 words without copying phrases.",
    ],
    B2: [
      "Write a 250-word argumentative essay on remote work.",
      "Write a cover letter paragraph for an internship in Germany.",
      "Rewrite a passive-heavy paragraph in active voice.",
    ],
    C1: [
      "Write a 300-word analysis of a current social issue.",
      "Draft a formal proposal with problem, options and recommendation.",
      "Rewrite a complex text for a general audience without losing accuracy.",
    ],
  },
};

export function PracticeStudio({
  level,
  recentSessions,
}: {
  level: string;
  recentSessions: {
    id: string;
    category: string;
    startedAt: string | Date;
    durationSeconds: number;
    status: string;
  }[];
}) {
  const queryClient = useQueryClient();
  const [trackId, setTrackId] = useState<(typeof tracks)[number]["id"]>(
    "listening",
  );
  const [promptIndex, setPromptIndex] = useState(0);

  const promptList = useMemo(
    () => prompts[trackId]?.[level] ?? prompts[trackId]?.A1 ?? [],
    [trackId, level],
  );
  const prompt = promptList[promptIndex % Math.max(1, promptList.length)];
  const track = tracks.find((item) => item.id === trackId)!;

  const start = useMutation({
    mutationFn: () =>
      apiFetch("/api/v1/study-sessions", {
        method: "POST",
        ...jsonBody({ category: trackId }),
      }),
    onSuccess: () => {
      toast.success(`${track.label} session started`);
      queryClient.invalidateQueries({ queryKey: ["study-session"] });
      queryClient.invalidateQueries({ queryKey: ["practice"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tracks.map((item) => {
          const Icon = item.icon;
          const active = item.id === trackId;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTrackId(item.id);
                setPromptIndex(0);
              }}
              className={cn(
                "rounded-2xl border p-4 text-left transition-[border-color,background-color] duration-200 ease-brand",
                active
                  ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                  : "border-[var(--card-border)] bg-[var(--card-solid)] hover:border-[var(--card-border-strong)]",
              )}
            >
              <span
                className="grid h-9 w-9 place-items-center rounded-xl"
                style={{
                  background: `color-mix(in srgb, ${item.color} 15%, transparent)`,
                  color: item.color,
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-3 text-sm font-semibold">{item.label}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card variant="strong" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,var(--primary-soft),transparent_55%)]" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone="primary">
                <Sparkles className="h-3 w-3" /> {track.label} · {level}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPromptIndex((value) => value + 1)}
              >
                <RefreshCw /> Another prompt
              </Button>
            </div>
            <p className="mt-6 text-balance text-xl font-medium leading-snug tracking-tight">
              {prompt ?? "Choose a track to get a prompt."}
            </p>
            <p className="mt-3 text-xs text-muted">
              Aim for 15–25 focused minutes. Quality of attention beats duration.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={() => start.mutate()} loading={start.isPending}>
                <Timer /> Start {track.label.toLowerCase()} session
              </Button>
              <Button asChild variant="secondary">
                <a href="/flashcards">Warm up with cards</a>
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Session timer</p>
              <p className="text-xs text-muted">
                Pause, resume, and save real minutes.
              </p>
            </div>
            <Badge tone="neutral">FSRS not involved</Badge>
          </div>
          <div className="mt-4">
            <StudyTimer />
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Recent sessions</p>
            <p className="text-xs text-muted">
              Straight from your study_sessions table.
            </p>
          </div>
          <Badge tone="neutral">{recentSessions.length} records</Badge>
        </div>
        {recentSessions.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[var(--card-border-strong)] px-4 py-8 text-center text-sm text-muted">
            No sessions yet. Start one above and your history will appear here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--card-border)]">
            {recentSessions.slice(0, 8).map((session) => (
              <div
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                  <span className="font-medium capitalize">{session.category}</span>
                  <Badge tone={session.status === "completed" ? "success" : "neutral"}>
                    {session.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span>
                    {new Date(session.startedAt).toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="font-mono">
                    {Math.max(0, Math.round(session.durationSeconds / 60))} min
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
