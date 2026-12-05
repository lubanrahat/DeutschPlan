import Link from "next/link";

import { cn } from "@/lib/utils";

export function Brand({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/dashboard"
      className={cn("group flex items-center gap-3", className)}
      aria-label="DeutschPlan home"
    >
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-[linear-gradient(145deg,var(--primary),color-mix(in_srgb,var(--primary)_55%,#0b3329))] text-[var(--primary-foreground)] shadow-[0_12px_28px_-16px_var(--primary)]">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.45),transparent_45%)]" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="relative h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M5 4.5h7.2a4.3 4.3 0 0 1 0 8.6H5V4.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M5 13.1h8.1a4.4 4.4 0 0 1 0 8.8H5v-8.8Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.62"
          />
        </svg>
      </span>
      {compact ? null : (
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-tight tracking-tight">
            DeutschPlan
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
            A1 → C1
          </span>
        </span>
      )}
    </Link>
  );
}
