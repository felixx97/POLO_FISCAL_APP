/**
 * @file src/app/manifest.ts
 * @description Manifesto Web App (PWA) da PoloFiscal com os ícones oficiais da marca.
 */

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PoloFiscal — Endereço Fiscal SC-401 Florianópolis",
    short_name: "PoloFiscal",
    description:
      "Endereço fiscal homologado na Rodovia SC-401 em Florianópolis para MEI, SLU, LTDA e E-commerce.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F8FAFC",
    theme_color: "#2563EB",
    lang: "pt-BR",
    categories: ["business", "finance", "productivity"],
    icons: [
      {
        src: "/images/icon-polofiscal-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/icon-polofiscal-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
