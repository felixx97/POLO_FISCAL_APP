/**
 * @file src/data/mock-dashboard.ts
 * @description Dados demonstrativos tipados para o Painel do Cliente (`/painel`).
 *
 * Quando o banco MySQL da Hostinger e a API v2 da Conta Azul forem conectados,
 * este arquivo será substituído por consultas reais no Server Component da rota
 * `/painel` usando `src/lib/db.ts` e `src/services/crm-sync.service.ts`.
 */

import type { ClientDashboardData } from "@/types/billing";

export const MOCK_CLIENT_DASHBOARD: ClientDashboardData = {
  user: {
    id: "usr_demo_01",
    role: "client",
    fullName: "Mariana Costa Ferreira",
    email: "mariana@aurora-digital.com.br",
    whatsappNumber: "(48) 99812-4410",
    cpf: "123.456.789-00",
    verificationStatus: "approved",
    createdAt: "2026-08-10T14:20:00Z",
    company: {
      legalName: "Aurora Tecnologia e Consultoria LTDA",
      tradeName: "Aurora Digital",
      cnpj: "54.218.903/0001-74",
      legalNature: "LTDA",
      businessProfile: "servicos",
      municipalRegistration: "PMF-492810",
      fiscalAddressFormatted:
        "Rodovia José Carlos Daux (SC-401), 4190 – Bloco B · High Tech Business Center, Saco Grande, Florianópolis/SC · CEP 88032-005",
    },
    subscription: {
      subscriptionId: "sub_sede401_0089",
      planId: "essencial",
      billingCycle: "monthly",
      amountBRL: 89,
      status: "active",
      startedAt: "2026-08-15T00:00:00Z",
      nextDueDate: "2026-12-15",
    },
    crmReference: {
      provider: "mock",
      externalCustomerId: "ca_pessoa_98412",
      externalContractId: "ca_contrato_44109",
      lastSyncedAt: "2026-12-11T10:30:00Z",
    },
  },
  invoices: [
    {
      id: "inv_2026_12",
      contaAzulChargeId: "ca_cobranca_202612",
      competenceLabel: "Dezembro / 2026",
      billingCycle: "monthly",
      paymentMethod: "boleto_pix",
      amountBRL: 89,
      dueDate: "2026-12-15",
      status: "open",
      boletoUrl: "#boleto-dezembro",
      boletoBarcode: "34191.79001 01043.510047 91020.150008 4 99280000008900",
      pixCopyPaste:
        "00020126580014BR.GOV.BCB.PIX0136polofiscal-contaazul-cobranca-202612520400005303986540589.005802BR5914POLOFISCAL SC 6013FLORIANOPOLIS62180514POLOFISCAL20266304A1B2",
    },
    {
      id: "inv_2026_11",
      contaAzulChargeId: "ca_cobranca_202611",
      competenceLabel: "Novembro / 2026",
      billingCycle: "monthly",
      paymentMethod: "boleto_pix",
      amountBRL: 89,
      dueDate: "2026-11-15",
      paidAt: "2026-11-13",
      status: "paid",
      boletoUrl: "#boleto-novembro",
    },
    {
      id: "inv_2026_10",
      contaAzulChargeId: "ca_cobranca_202610",
      competenceLabel: "Outubro / 2026",
      billingCycle: "monthly",
      paymentMethod: "boleto_pix",
      amountBRL: 89,
      dueDate: "2026-10-15",
      paidAt: "2026-10-14",
      status: "paid",
      boletoUrl: "#boleto-outubro",
    },
    {
      id: "inv_annual_preview",
      contaAzulChargeId: "ca_oferta_anual_2027",
      competenceLabel: "Anuidade 2027 (Opcional · 10% OFF)",
      billingCycle: "annual",
      paymentMethod: "boleto_pix",
      amountBRL: 959,
      dueDate: "2027-01-10",
      status: "open",
      boletoUrl: "#boleto-anual",
      boletoBarcode: "34191.79001 01043.510047 91020.150008 9 99540000095900",
      pixCopyPaste:
        "00020126580014BR.GOV.BCB.PIX0136sede401-contaazul-anuidade-20275204000053039865406959.005802BR5914SEDE401 FISCAL6013FLORIANOPOLIS62180514SEDE401ANU20276304C3D4",
    },
  ],
  documents: [
    {
      id: "doc_contract",
      title: "Contrato de Endereço Fiscal Assinado",
      category: "contract",
      status: "available",
      updatedAt: "15/08/2026",
      fileSizeLabel: "PDF · 420 KB",
      downloadUrl: "#contrato-pdf",
    },
    {
      id: "doc_iptu",
      title: "Cópia do IPTU SC-401 (Exercício Atual)",
      category: "iptu",
      status: "available",
      updatedAt: "15/08/2026",
      fileSizeLabel: "PDF · 1,1 MB",
      downloadUrl: "#iptu-pdf",
    },
    {
      id: "doc_viability",
      title: "Declaração para Viabilidade JUCESC / PMF",
      category: "viability",
      status: "available",
      updatedAt: "15/08/2026",
      fileSizeLabel: "PDF · 290 KB",
      downloadUrl: "#viabilidade-pdf",
    },
  ],
  correspondences: [
    {
      id: "mail_01",
      senderName: "Prefeitura Municipal de Florianópolis — Alvará Digital",
      receivedAt: "04/12/2026 · 14:18",
      category: "fiscal",
      whatsappNotified: true,
      status: "scanned",
    },
    {
      id: "mail_02",
      senderName: "Banco Inter Empresas — Cartão Corporativo",
      receivedAt: "21/11/2026 · 10:05",
      category: "bank",
      whatsappNotified: true,
      status: "awaiting_pickup",
    },
  ],
};
