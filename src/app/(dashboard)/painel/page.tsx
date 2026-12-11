/**
 * @file src/app/(dashboard)/painel/page.tsx
 * @description Rota do Painel do Cliente (`/painel`) no Route Group `(dashboard)`.
 *
 * SEO & Privacidade:
 * - Marcada com `robots: { index: false, follow: false }` para impedir indexação
 *   pelo Google (reforçando o `disallow: /painel` em `src/app/robots.ts`).
 * - Quando o MySQL da Hostinger e a autenticação forem ativados, este Server
 *   Component validará a sessão e buscará as faturas e documentos diretamente
 *   do banco de dados.
 */

import type { Metadata } from "next";
import { ClientPortalShell } from "@/components/dashboard/ClientPortalShell";
import { MOCK_CLIENT_DASHBOARD } from "@/data/mock-dashboard";

export const metadata: Metadata = {
  title: "Painel do Cliente",
  description:
    "Acompanhe seus boletos mensais e anuais, código PIX, contrato assinado, IPTU e correspondências da sua sede fiscal na SC-401.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ClientDashboardPage() {
  return <ClientPortalShell data={MOCK_CLIENT_DASHBOARD} />;
}
