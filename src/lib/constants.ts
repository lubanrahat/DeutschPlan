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
  { label: string; color: string; icon: LucideIcon }
> = {
  vocabulary: {
    label: "Vocabulary",
    color: "var(--cat-vocabulary)",
    icon: BookOpen,
  },
  grammar: {
    label: "Grammar",
    color: "var(--cat-grammar)",
    icon: GraduationCap,
  },
  listening: {
    label: "Listening",
    color: "var(--cat-listening)",
    icon: Sparkles,
  },
  reading: {
    label: "Reading",
    color: "var(--cat-reading)",
    icon: BookOpen,
  },
  speaking: {
    label: "Speaking",
    color: "var(--cat-speaking)",
    icon: Mic,
  },
  writing: {
    label: "Writing",
    color: "var(--cat-writing)",
    icon: ClipboardList,
  },
  revision: {
    label: "Revision",
    color: "var(--cat-revision)",
    icon: Timer,
  },
  assessment: {
    label: "Assessment",
    color: "var(--cat-assessment)",
    icon: BarChart3,
  },
};

export const levelMeta: Record<
  string,
  { label: string; name: string; color: string }
> = {
  A1: { label: "A1", name: "Beginner", color: "var(--level-a1)" },
  A2: { label: "A2", name: "Elementary", color: "var(--level-a2)" },
  B1: { label: "B1", name: "Intermediate", color: "var(--level-b1)" },
  B2: { label: "B2", name: "Upper intermediate", color: "var(--level-b2)" },
  C1: { label: "C1", name: "Advanced", color: "var(--level-c1)" },
};

export const priorityMeta: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "var(--priority-low)" },
  medium: { label: "Medium", color: "var(--priority-medium)" },
  high: { label: "High", color: "var(--priority-high)" },
  urgent: { label: "Urgent", color: "var(--priority-urgent)" },
};

export const statusMeta: Record<string, { label: string; color: string }> = {
  not_started: { label: "Not started", color: "var(--status-not-started)" },
  in_progress: { label: "In progress", color: "var(--status-in-progress)" },
  completed: { label: "Completed", color: "var(--status-completed)" },
  skipped: { label: "Skipped", color: "var(--status-skipped)" },
};

/** German articles keep their mnemonic colour, tuned for both themes. */
export const articleMeta: Record<string, { label: string; color: string }> = {
  der: { label: "der", color: "var(--cat-revision)" },
  die: { label: "die", color: "var(--cat-listening)" },
  das: { label: "das", color: "var(--cat-speaking)" },
};

export function articleColor(article?: string | null) {
  return articleMeta[article ?? ""]?.color ?? "var(--cat-speaking)";
}
