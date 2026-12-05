import {
  BarChart3,
  BookOpen,
  Brain,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Library,
  ListTodo,
  Map,
  Mic,
  Settings,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export const primaryNav: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Your learning overview",
  },
  {
    label: "Roadmap",
    href: "/roadmap",
    icon: Map,
    description: "A1 to C1 learning journey",
  },
  {
    label: "Planner",
    href: "/planner",
    icon: CalendarDays,
    description: "Plan your study day",
  },
  {
    label: "Tasks",
    href: "/tasks",
    icon: ListTodo,
    description: "Manage learning tasks",
  },
  {
    label: "Vocabulary",
    href: "/vocabulary",
    icon: BookOpen,
    description: "Your word collection",
  },
  {
    label: "Flashcards",
    href: "/flashcards",
    icon: Brain,
    description: "Spaced repetition reviews",
  },
  {
    label: "Grammar",
    href: "/grammar",
    icon: GraduationCap,
    description: "Grammar topics and practice",
  },
  {
    label: "Practice",
    href: "/practice",
    icon: Mic,
    description: "Reading, listening & speaking",
  },
  {
    label: "Calendar",
    href: "/calendar",
    icon: ClipboardList,
    description: "Study history and schedule",
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Progress and consistency",
  },
  {
    label: "Resources",
    href: "/resources",
    icon: Library,
    description: "Books, videos and notes",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Profile and preferences",
  },
];

export const mobileNav: NavItem[] = primaryNav.filter((item) =>
  ["/dashboard", "/tasks", "/vocabulary", "/flashcards", "/analytics"].includes(
    item.href,
  ),
);

export const categoryMeta: Record<
  string,
  { label: string; color: string; icon: LucideIcon; tint: string }
> = {
  vocabulary: {
    label: "Vocabulary",
    color: "#38bdf8",
    tint: "rgba(56,189,248,0.14)",
    icon: BookOpen,
  },
  grammar: {
    label: "Grammar",
    color: "#a78bfa",
    tint: "rgba(167,139,250,0.14)",
    icon: GraduationCap,
  },
  listening: {
    label: "Listening",
    color: "#f472b6",
    tint: "rgba(244,114,182,0.14)",
    icon: Sparkles,
  },
  reading: {
    label: "Reading",
    color: "#fbbf24",
    tint: "rgba(251,191,36,0.14)",
    icon: BookOpen,
  },
  speaking: {
    label: "Speaking",
    color: "#34d399",
    tint: "rgba(52,211,153,0.14)",
    icon: Mic,
  },
  writing: {
    label: "Writing",
    color: "#fb923c",
    tint: "rgba(251,146,60,0.14)",
    icon: ClipboardList,
  },
  revision: {
    label: "Revision",
    color: "#818cf8",
    tint: "rgba(129,140,248,0.14)",
    icon: Timer,
  },
  assessment: {
    label: "Assessment",
    color: "#e879f9",
    tint: "rgba(232,121,249,0.14)",
    icon: BarChart3,
  },
};

export const levelMeta: Record<
  string,
  { label: string; name: string; color: string }
> = {
  A1: { label: "A1", name: "Beginner", color: "#34d399" },
  A2: { label: "A2", name: "Elementary", color: "#38bdf8" },
  B1: { label: "B1", name: "Intermediate", color: "#818cf8" },
  B2: { label: "B2", name: "Upper intermediate", color: "#a78bfa" },
  C1: { label: "C1", name: "Advanced", color: "#fbbf24" },
};

export const priorityMeta: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "#94a3b8" },
  medium: { label: "Medium", color: "#38bdf8" },
  high: { label: "High", color: "#fb923c" },
  urgent: { label: "Urgent", color: "#f43f5e" },
};

export const statusMeta: Record<string, { label: string; color: string }> = {
  not_started: { label: "Not started", color: "#94a3b8" },
  in_progress: { label: "In progress", color: "#38bdf8" },
  completed: { label: "Completed", color: "#34d399" },
  skipped: { label: "Skipped", color: "#64748b" },
};
