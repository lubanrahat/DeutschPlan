"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { CloudShader } from "@/components/ui/cloud-shader";

const subscribe = () => () => {};

/**
 * The hero atmosphere: a slow, brand-tinted cloud drift behind the
 * product frame. It renders at half size and scales up — the clouds are
 * soft, so nothing is lost and the GPU does a quarter of the work.
 */
export function HeroSky() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === "dark";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden animate-fade-in"
    >
      {/* CSS sky behind the canvas: the atmosphere survives a missing
          WebGL context, and the canvas paints over it when available. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--hero-sky-top),var(--hero-sky-bottom))]" />
      <div className="absolute left-0 top-0 h-1/2 w-1/2 origin-top-left scale-200">
        <CloudShader
          speed={0.55}
          count={5}
          cloudColor={dark ? "#3e6b5b" : "#fdfbf4"}
          skyTopColor={dark ? "#050d0a" : "#b7d4c3"}
          skyBottomColor={dark ? "#0c2a20" : "#efdec0"}
          className="h-full w-full min-h-0"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--background)] sm:h-32" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--background)] sm:h-32" />
    </div>
  );
}
