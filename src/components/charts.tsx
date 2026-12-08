"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
}: {
  data: { label: string; minutes: number; tasks: number; reviews: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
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
}: {
  data: { date: string; minutes: number; tasks: number; reviews: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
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
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={filtered}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={86}
          paddingAngle={3}
          stroke="transparent"
        >
          {filtered.map((entry, index) => (
            <Cell key={entry.name} fill={categoryColor(entry.name, index)} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span style={{ color: "var(--muted)", fontSize: 11 }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyComparisonChart({
  data,
}: {
  data: { label: string; minutes: number; tasks: number; reviews: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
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

export function MasteryRadial({ value }: { value: number }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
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
  );
}

export function VocabularyGrowthChart({
  data,
}: {
  data: { date: string; total: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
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
