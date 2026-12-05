"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/primitives";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const next =
    theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = !mounted
    ? Monitor
    : theme === "light"
      ? Sun
      : theme === "dark"
        ? Moon
        : Monitor;

  // `theme` is only known after next-themes reads localStorage, so the
  // theme-dependent label must stay stable during hydration. Rendering it
  // earlier caused a server/client attribute mismatch.
  const label = mounted
    ? `Switch theme (currently ${theme ?? "system"})`
    : "Toggle color theme";

  return (
    <Button
      variant="secondary"
      size="icon"
      onClick={() => setTheme(next)}
      aria-label={label}
      title="Toggle theme"
    >
      <Icon />
    </Button>
  );
}
