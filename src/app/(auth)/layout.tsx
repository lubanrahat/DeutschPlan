import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/primitives";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-[var(--card-border)] bg-[color-mix(in_srgb,var(--primary-soft)_32%,var(--background))] p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10">
          <Brand />
        </div>
        <div className="relative z-10 max-w-md">
          <Badge tone="accent" className="mb-5">
            <Sparkles className="h-3 w-3" />
            Learn with evidence
          </Badge>
          <h2 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em]">
            A quiet workspace for a very loud goal.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted">
            DeutschPlan keeps your roadmap, reviews, tasks and focus sessions in
            one place — and turns them into progress you can actually see.
          </p>
          <ul className="mt-7 space-y-3 text-sm">
            {[
              "FSRS scheduling tuned to your retention",
              "A weekly plan built around real minutes",
              "Grammar, listening, reading and speaking together",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10 flex items-center justify-between text-xs text-muted">
          <span>PostgreSQL · Better Auth · FSRS-6</span>
          <Link href="/" className="inline-flex items-center gap-1 hover:text-foreground">
            Back home <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </aside>

      <main className="relative flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <Brand />
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-[420px] animate-fade-up">{children}</div>
        </div>
      </main>
    </div>
  );
}
