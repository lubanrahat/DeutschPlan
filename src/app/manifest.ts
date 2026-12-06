import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeutschPlan — Learn German with a system",
    short_name: "DeutschPlan",
    description:
      "A calm, premium workspace for learning German from A1 to C1: roadmap, planner, FSRS flashcards, grammar, focus timer and real analytics.",
    start_url: "/",
    display: "standalone",
    background_color: "#080c0a",
    theme_color: "#0d7a63",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
