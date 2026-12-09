"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check, Clock3, Flame, Layers3, ListChecks } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const tasks = [
  {
    title: "Review 20 flashcards",
    meta: "Vocabulary · 8 min",
    initialDone: true,
  },
  {
    title: "Grammar: accusative case",
    meta: "Grammar · 25 min",
    initialDone: false,
  },
  {
    title: "Listening: Im Café",
    meta: "Listening · 15 min",
    initialDone: false,
  },
];

/**
 * A still product frame that plays one honest little story: a task is
 * completed, and the numbers that depend on it move with it. It plays once
 * when the frame comes into view, then holds the finished state.
 */
export function HeroDemo() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(
      () => setSettled(true),
      reduceMotion ? 0 : 1750,
    );
    return () => window.clearTimeout(timer);
  }, [inView, reduceMotion]);

  const stats = [
    {
      label: "Focus",
      value: settled ? "67m" : "42m",
      icon: Clock3,
      tone: "var(--primary)",
      moves: true,
    },
    {
      label: "Due cards",
      value: "18",
      icon: Layers3,
      tone: "var(--accent)",
      moves: false,
    },
    {
      label: "Tasks",
      value: settled ? "2/3" : "1/3",
      icon: ListChecks,
      tone: "var(--info)",
      moves: true,
    },
  ];

  return (
    <div ref={cardRef} className="relative" aria-hidden="true">
      {/* A quiet offset sheet gives the panel depth without another border. */}
      <div className="absolute inset-x-4 -bottom-3 top-8 rounded-[1.4rem] bg-[color-mix(in_srgb,var(--primary)_9%,transparent)]" />

      <div className="relative rounded-3xl border border-[var(--card-border-strong)] bg-[var(--card-solid)] p-4 shadow-[0_36px_80px_-42px_rgba(var(--shadow-color),0.6)] sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--card-border)] pb-4">
          <div className="min-w-0">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-muted">
              Today · A1
            </p>
            <p className="mt-1 truncate text-sm font-semibold">
              Guten Morgen, Rahat
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-2xs font-semibold text-[var(--accent-ink)]">
            <Flame className="h-3 w-3" />
            6-day streak
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-[var(--card-border)] bg-[var(--background-elevated)] p-2.5 sm:p-3"
              >
                <div className="flex items-start gap-1.5">
                  <Icon
                    className="mt-0.5 h-3 w-3 shrink-0"
                    style={{ color: stat.tone }}
                  />
                  <p className="min-h-[2.6em] text-2xs uppercase leading-[1.3] tracking-wider text-muted sm:min-h-0 sm:leading-normal">
                    {stat.label}
                  </p>
                </div>
                <p
                  className={cn(
                    "mt-1.5 text-lg font-semibold tabular-nums transition-colors duration-500",
                    stat.moves && settled ? "text-[var(--primary)]" : undefined,
                  )}
                  style={stat.moves && settled ? undefined : { color: stat.tone }}
                >
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 space-y-2.5">
          {tasks.map((task, index) => {
            const done = task.initialDone || (index === 1 && settled);

            return (
              <div
                key={task.title}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-500",
                  index === 1 && settled
                    ? "border-[color-mix(in_srgb,var(--primary)_28%,transparent)] bg-[var(--primary-soft)]"
                    : "border-[var(--card-border)] bg-[var(--background-elevated)]",
                )}
              >
                <span
                  className={cn(
                    "relative grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors duration-300",
                    done
                      ? "border-transparent bg-[var(--success)] text-white"
                      : "border-[var(--card-border-strong)] bg-transparent",
                  )}
                >
                  {done ? (
                    <motion.span
                      initial={
                        task.initialDone
                          ? false
                          : { scale: 0.4, opacity: 0 }
                      }
                      animate={{ scale: 1, opacity: 1 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 480, damping: 26 }
                      }
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </motion.span>
                  ) : null}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-sm font-medium transition-colors duration-300",
                      done ? "text-muted line-through" : undefined,
                    )}
                  >
                    {task.title}
                  </p>
                  <p className="text-2xs text-muted">{task.meta}</p>
                </div>

                {index === 1 && inView ? (
                  <motion.span
                    className="pointer-events-none absolute left-3 top-1/2 z-20 h-4 w-4 -translate-y-1/2 motion-reduce:hidden"
                    initial={{ x: 150, opacity: 0 }}
                    animate={{ x: 2, opacity: [0, 1, 1, 0] }}
                    transition={{
                      x: { duration: 1.45, ease: [0.32, 0.72, 0, 1] },
                      opacity: { duration: 2.6, times: [0, 0.14, 0.82, 1] },
                    }}
                  >
                    <CursorGlyph />
                  </motion.span>
                ) : null}

                {index === 1 && settled ? (
                  <motion.span
                    className="pointer-events-none absolute left-1 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full border border-[var(--primary)] motion-reduce:hidden"
                    initial={{ scale: 0.4, opacity: 0.55 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl bg-[var(--primary-soft)] p-3">
          <div className="flex items-center justify-between text-2xs">
            <span className="font-medium text-[var(--primary)]">Weekly goal</span>
            <span className="tabular-nums text-muted">
              {settled ? "173" : "148"} / 245 min
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]">
            <motion.div
              className="h-full rounded-full bg-[var(--primary)]"
              initial={false}
              animate={{ width: settled ? "70.6%" : "60.4%" }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
          <div className="mt-2 h-4 text-2xs">
            {settled ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.35 }}
                className="flex items-center gap-1 font-medium text-[var(--primary)]"
              >
                <Check className="h-3 w-3" strokeWidth={3} />
                Session saved · +25 min
              </motion.span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CursorGlyph() {
  return (
    <svg
      viewBox="0 0 16 18"
      className="h-4 w-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
    >
      <path
        d="M1.6 1.2 13.7 9.3l-5.8.8-2.5 5.6Z"
        fill="var(--primary)"
        stroke="white"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
