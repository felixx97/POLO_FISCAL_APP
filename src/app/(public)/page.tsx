/**
 * @file src/app/(public)/page.tsx
 * @description Landing Page principal do Sede401 (Route Group `(public)`).
 *
 * Inclui dados estruturados JSON-LD (`LocalBusiness`, `Service` e `FAQPage`)
 * seguindo o padrão Schema.org para enriquecer os resultados orgânicos no Google
 * (Rich Results de FAQ, endereço local em Florianópolis e faixa de preço).
 */

import { EconomyComparison } from "@/components/landing/EconomyComparison";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Navbar } from "@/components/landing/Navbar";
import { PlanSelector } from "@/components/landing/PlanSelector";
import { SpaceShowcase } from "@/components/landing/SpaceShowcase";
import { FAQ_ITEMS, FISCAL_PLANS } from "@/data/plans";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://fiscal.felixtec.com.br";

function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#organization`,
        name: "PoloFiscal — Endereço Fiscal Florianópolis",
        url: SITE_URL,
        image: `${SITE_URL}/images/fachada-high-tech-sc401.jpg`,
        description:
          "Endereço fiscal homologado no High Tech Business Center (Rodovia SC-401, 4190 – Bloco B, Saco Grande, Florianópolis) para MEI, SLU, LTDA e e-commerce com opção de Inscrição Estadual na SEF-SC.",
        priceRange: "R$ 89 - R$ 139",
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Rodovia José Carlos Daux (SC-401), 4190 – Bloco B, High Tech Business Center, Saco Grande",
          postalCode: "88032-005",
          addressLocality: "Florianópolis",
          addressRegion: "SC",
          addressCountry: "BR",
        },
        areaServed: {
          "@type": "City",
          name: "Florianópolis",
        },
      },
      {
        "@type": "Service",
        name: "Endereço Fiscal SC-401 Florianópolis",
        provider: {
          "@id": `${SITE_URL}/#organization`,
        },
        areaServed: "Santa Catarina, Brasil",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Planos de Endereço Fiscal PoloFiscal",
          itemListElement: FISCAL_PLANS.map((plan) => ({
            "@type": "Offer",
            name: plan.name,
            description: plan.tagline,
            price: plan.monthlyPriceBRL.toFixed(2),
            priceCurrency: "BRL",
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export default function LandingPage() {
  const jsonLd = buildStructuredData();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#090D16]">
      {/* Dados estruturados Schema.org para indexação rica no Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1">
        <Hero />
        <PlanSelector />
        <EconomyComparison />
        <HowItWorks />
        <SpaceShowcase />
        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
