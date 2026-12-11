import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Routes of the previous version (hiragana-only MVP), kept working for bookmarks.
  async redirects() {
    return [
      { source: "/hiragana", destination: "/kana/hiragana", permanent: true },
      { source: "/hiragana/lecture", destination: "/kana/hiragana/lecture", permanent: true },
      { source: "/hiragana/calligraphie", destination: "/kana/hiragana/ecriture", permanent: true },
      { source: "/hiragana/cours", destination: "/kana/hiragana", permanent: true },
      { source: "/katakana/:path*", destination: "/kana/katakana", permanent: true },
      { source: "/kanji/:path*", destination: "/kana", permanent: false },
    ];
  },
  cacheComponents: true,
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
