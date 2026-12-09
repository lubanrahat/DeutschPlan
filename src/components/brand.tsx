import Link from "next/link";

import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[27%] text-[#f8fffc]",
        "bg-[linear-gradient(145deg,#19ab8c_0%,#0d7a63_52%,#06483a_100%)]",
        "shadow-[0_10px_24px_-14px_rgba(6,72,58,0.9)] ring-1 ring-inset ring-white/15",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,0.32),transparent_56%)]" />
      <svg viewBox="0 0 48 48" className="relative h-full w-full" aria-hidden="true">
        <path
          d="M17.8 30.2 14.9 37.1l10.2-5.4Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect x="10.1" y="9.2" width="27.8" height="22" rx="11" fill="currentColor" />
        <path
          d="M16.1 25.3h5.3v-4h5.1v-4h3.4"
          fill="none"
          stroke="#0b6a56"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M30.1 14.6 33.6 17.3l-3.5 2.7Z" fill="#e8a516" />
      </svg>
    </span>
  );
}

export function Brand({
  className,
  compact = false,
  href = "/dashboard",
}: {
  className?: string;
  compact?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-3", className)}
      aria-label="DeutschPlan home"
    >
      <BrandMark
        size={compact ? 36 : 40}
        className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
      />
      {compact ? null : (
        <span className="min-w-0">
          <span className="block text-[15.5px] font-semibold leading-none tracking-[-0.02em]">
            DeutschPlan
          </span>
          <span className="mt-1.5 block text-[9.5px] font-semibold uppercase leading-none tracking-[0.24em] text-muted">
            A1 <span className="text-[var(--accent)]">→</span> C1
          </span>
        </span>
      )}
    </Link>
  );
}
