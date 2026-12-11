/**
 * @file src/app/layout.tsx
 * @description Layout raiz da aplicação PoloFiscal (Next.js App Router).
 *
 * Responsabilidades:
 * 1. Carregar fontes Google otimizadas (`Inter` e `Plus Jakarta Sans`) com CLS zero.
 * 2. Configurar SEO técnico completo, favicon oficial da PoloFiscal e OpenGraph.
 * 3. Exibir a `SplashScreen` nativa com a logo PoloFiscal na primeira abertura.
 */

import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SplashScreen } from "@/components/ui/splash-screen";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://fiscal.felixtec.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PoloFiscal — Endereço Fiscal na SC-401 em Florianópolis",
    template: "%s | PoloFiscal",
  },
  description:
    "Endereço fiscal no High Tech Business Center (SC-401, nº 4190) em Florianópolis a partir de R$ 89/mês. Documentação pronta para JUCESC, Prefeitura e Inscrição Estadual na SEF-SC.",
  applicationName: "PoloFiscal",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "PoloFiscal",
    "endereço fiscal Florianópolis",
    "escritório virtual SC-401",
    "endereço fiscal High Tech Floripa",
    "endereço fiscal com inscrição estadual SC",
    "abrir CNPJ Florianópolis",
    "endereço fiscal MEI LTDA Florianópolis",
  ],
  authors: [{ name: "PoloFiscal" }],
  creator: "PoloFiscal",
  publisher: "PoloFiscal",
  category: "business",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PoloFiscal",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    title: "PoloFiscal — Endereço Fiscal na SC-401, Florianópolis",
    description:
      "Endereço fiscal na SC-401 sem expor sua casa. Planos a partir de R$ 89/mês com opção de Inscrição Estadual na SEF-SC.",
    siteName: "PoloFiscal",
    images: [
      {
        url: "/images/fachada-high-tech-sc401.jpg",
        alt: "Fachada do High Tech Floripa 4190 na Rodovia SC-401 em Florianópolis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PoloFiscal — Endereço Fiscal na SC-401 em Florianópolis",
    description:
      "Registre seu CNPJ em Florianópolis sem alugar sala física. A partir de R$ 89/mês.",
    images: ["/images/fachada-high-tech-sc401.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8FAFC",
};

interface RootLayoutProps {
  readonly children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen bg-[#F8FAFC] text-[#090D16] antialiased selection:bg-[#2563EB]/15 selection:text-[#1D4ED8]">
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
