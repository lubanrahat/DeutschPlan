import { Compass } from "lucide-react";
import Link from "next/link";

import { Button, Card } from "@/components/ui/primitives";

export default function AppNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Compass className="h-5 w-5" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          404
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The link may be out of date. Everything you have saved is still in your
          workspace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/roadmap">Open roadmap</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
