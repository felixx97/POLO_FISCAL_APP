/**
 * @file src/app/sitemap.ts
 * @description Sitemap XML dinâmico (`/sitemap.xml`) gerado pelo Next.js App Router.
 * Facilita a descoberta e indexação rápida no Google Search Console.
 */

import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://fiscal.felixtec.com.br";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
