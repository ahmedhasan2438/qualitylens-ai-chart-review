import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // The landing page is a static page built with the design kit in public/site; serve it at "/".
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/site/index.html" }], afterFiles: [], fallback: [] };
  },
  partialPrefetching: true,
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
