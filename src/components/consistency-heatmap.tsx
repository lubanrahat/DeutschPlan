import { cn } from "@/lib/utils";

export type HeatmapDay = {
  date: string;
  minutes: number;
  tasks: number;
  reviews: number;
};

function cellColor(minutes: number) {
  if (minutes <= 0) {
    return "color-mix(in srgb, var(--muted) 10%, transparent)";
  }
  const intensity = Math.min(1, minutes / 60);
  return `color-mix(in srgb, var(--primary) ${25 + intensity * 70}%, transparent)`;
}

/**
 * Shared activity map. The grid keeps its natural width and the summary fills
 * the rest of the card, so the same component works in a half-width dashboard
 * card and a full-width analytics card without a wall of empty space.
 */
export function ConsistencyHeatmap({
  days,
  activeDays,
  consistency,
  currentStreak,
  longestStreak,
  className,
}: {
  days: HeatmapDay[];
  activeDays: number;
  consistency: number;
  currentStreak: number;
  longestStreak: number;
  className?: string;
}) {
  const weeks: HeatmapDay[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  const stats = [
    { label: "Active days", value: `${activeDays}/${days.length}` },
    { label: "Consistency", value: `${consistency}%` },
    {
      label: "Current streak",
      value: `${currentStreak} ${currentStreak === 1 ? "day" : "days"}`,
    },
    {
      label: "Best streak",
      value: `${longestStreak} ${longestStreak === 1 ? "day" : "days"}`,
    },
  ];

  const legend = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <div
          className="flex gap-1 overflow-x-auto pb-1"
          role="img"
          aria-label={`Study activity over the last ${days.length} days. ${activeDays} active days, ${consistency}% consistency.`}
        >
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.minutes} min · ${day.tasks} tasks · ${day.reviews} reviews`}
                  className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--card-border)]"
                  style={{ background: cellColor(day.minutes) }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 text-2xs text-muted">
          <span>{days.length} days ago</span>
          <span className="flex items-center gap-1">
            Less
            {legend.map((value) => (
              <span
                key={value}
                className="h-2.5 w-2.5 rounded-[2px]"
                style={{
                  background:
                    value === 0
                      ? "color-mix(in srgb, var(--muted) 10%, transparent)"
                      : `color-mix(in srgb, var(--primary) ${25 + value * 70}%, transparent)`,
                }}
              />
            ))}
            More
          </span>
        </div>
      </div>

      <dl className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:w-64 lg:grid-cols-2">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] px-3 py-2.5"
          >
            <dt className="text-2xs uppercase tracking-[0.12em] text-muted">
              {stat.label}
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
