/**
 * @file src/app/robots.ts
 * @description Regras oficiais de indexação (`robots.txt`) geradas nativamente
 * pelo Next.js App Router para motores de busca como o Googlebot.
 *
 * Permite rastrear todas as páginas públicas (Landing Page) e bloqueia
 * rotas privadas (`/painel`, `/api`) para proteger dados de clientes e
 * concentrar o orçamento de rastreamento (crawl budget) nas páginas comerciais.
 */

import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://fiscal.felixtec.com.br";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/painel", "/painel/", "/api/", "/admin/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
