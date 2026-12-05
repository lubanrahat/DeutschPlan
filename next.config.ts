import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Every page in `(app)` reads the session cookie and queries PostgreSQL, so
  // there is no meaningful static shell to prerender. Cache Components plus
  // Partial Prefetching would force every route to opt out with
  // `instant = false`, so they stay off until the app has cacheable segments.
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
