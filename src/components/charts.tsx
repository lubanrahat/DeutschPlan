"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { categoryMeta } from "@/lib/constants";

const axisStyle = {
  fontSize: 11,
  fill: "var(--muted)",
} as const;

const tooltipStyle = {
  background: "var(--card-solid)",
  border: "1px solid var(--card-border-strong)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
  boxShadow: "0 18px 40px -24px rgba(0,0,0,0.45)",
} as const;

export function WeeklyActivityChart({
  data,
  height = 240,
}: {
  data: { label: string; minutes: number; tasks: number; reviews: number }[];
  height?: number | `${number}%`;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barGap={4}>
        <CartesianGrid
          strokeDasharray="3 6"
          vertical={false}
          stroke="var(--card-border)"
        />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisStyle} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={axisStyle}
          width={32}
          unit="m"
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--primary-soft)" }} />
        <Bar dataKey="minutes" name="Minutes" fill="var(--primary)" radius={[6, 6, 2, 2]} maxBarSize={26} />
        <Bar dataKey="reviews" name="Reviews" fill="var(--accent-ink)" radius={[6, 6, 2, 2]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DailyMinutesChart({
  data,
  height = 280,
}: {
  data: { date: string; minutes: number; tasks: number; reviews: number }[];
  height?: number | `${number}%`;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="minutesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.42} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--card-border)" />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tick={axisStyle}
          tickFormatter={(value: string) => value.slice(5)}
          minTickGap={28}
        />
        <YAxis tickLine={false} axisLine={false} tick={axisStyle} width={34} />
        <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--muted)" }} />
        <Area
          type="monotone"
          dataKey="minutes"
          name="Minutes"
          stroke="var(--primary)"
          strokeWidth={2}
          fill="url(#minutesFill)"
        />
        <Line
          type="monotone"
          dataKey="reviews"
          name="Reviews"
          stroke="var(--accent-ink)"
          strokeWidth={1.5}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

const categoryColors = [
  "var(--cat-vocabulary)",
  "var(--cat-grammar)",
  "var(--cat-reading)",
  "var(--cat-listening)",
  "var(--cat-speaking)",
  "var(--cat-writing)",
  "var(--cat-revision)",
  "var(--cat-assessment)",
];

/** Keep the donut in step with the category dots used elsewhere. */
function categoryColor(name: string, index: number) {
  const match = Object.values(categoryMeta).find(
    (meta) => meta.label.toLowerCase() === name.toLowerCase(),
  );
  return match?.color ?? categoryColors[index % categoryColors.length];
}

export function CategoryDonut({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const filtered = data.filter((item) => item.value > 0);
  if (filtered.length === 0) {
    return (
      <div className="grid h-[220px] place-items-center text-sm text-muted">
        No sessions yet
      </div>
    );
  }
  const total = filtered.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="flex flex-col">
      <div className="relative h-[190px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filtered}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              stroke="transparent"
            >
              {filtered.map((entry, index) => (
                <Cell key={entry.name} fill={categoryColor(entry.name, index)} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-xl font-semibold tabular-nums tracking-tight">
              {total}
            </p>
            <p className="text-2xs uppercase tracking-[0.14em] text-muted">
              minutes
            </p>
          </div>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {filtered.map((entry, index) => (
          <li
            key={entry.name}
            className="flex items-center gap-2 text-xs text-muted"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: categoryColor(entry.name, index) }}
            />
            <span className="truncate">{entry.name}</span>
            <span className="ml-auto shrink-0 tabular-nums text-foreground">
              {entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MonthlyComparisonChart({
  data,
  height = 260,
}: {
  data: { label: string; minutes: number; tasks: number; reviews: number }[];
  height?: number | `${number}%`;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--card-border)" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisStyle} />
        <YAxis tickLine={false} axisLine={false} tick={axisStyle} width={34} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="minutes" name="Minutes" fill="var(--primary)" radius={[6, 6, 2, 2]} />
        <Bar dataKey="reviews" name="Reviews" fill="var(--accent-ink)" radius={[6, 6, 2, 2]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MasteryRadial({
  value,
  height = 170,
}: {
  value: number;
  height?: number | string;
}) {
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          data={[{ name: "Mastery", value }]}
          innerRadius="72%"
          outerRadius="100%"
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar
            dataKey="value"
            cornerRadius={12}
            fill="var(--primary)"
            background={{ fill: "var(--primary-soft)" }}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="text-2xl font-semibold tabular-nums tracking-tight">
            {value}%
          </p>
          <p className="text-2xs uppercase tracking-[0.14em] text-muted">
            mastery
          </p>
        </div>
      </div>
    </div>
  );
}

export function VocabularyGrowthChart({
  data,
  height = 220,
}: {
  data: { date: string; total: number }[];
  height?: number | `${number}%`;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-ink)" stopOpacity={0.4} />
            <stop offset="100%" stopColor="var(--accent-ink)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--card-border)" />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tick={axisStyle}
          tickFormatter={(value: string) => value.slice(5)}
          minTickGap={30}
        />
        <YAxis tickLine={false} axisLine={false} tick={axisStyle} width={34} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area
          type="monotone"
          dataKey="total"
          name="Words"
          stroke="var(--accent-ink)"
          strokeWidth={2}
          fill="url(#growthFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
