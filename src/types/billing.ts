/**
 * @file src/types/billing.ts
 * @description Tipagem estrita para faturas/boletos/PIX sincronizados com a
 * API v2 da Conta Azul, documentos fiscais do cliente (Contrato/IPTU) e
 * registro de correspondências recebidas na Rodovia SC-401.
 */

import type { BillingCycle } from "./plan";
import type { UserAccount } from "./user";

export type InvoiceStatus = "open" | "paid" | "overdue" | "canceled";

export type PaymentMethod = "boleto" | "pix" | "boleto_pix";

/**
 * Representa uma cobrança (mensal ou anual) gerada na Conta Azul e espelhada
 * na tabela `invoices` do banco MySQL.
 */
export interface InvoiceItem {
  readonly id: string;
  /** ID da parcela/cobrança retornado pela API v2 da Conta Azul */
  readonly contaAzulChargeId?: string;
  /** Competência exibida ao cliente (ex.: "Dezembro/2026" ou "Anuidade 2026/2027") */
  readonly competenceLabel: string;
  readonly billingCycle: BillingCycle;
  readonly paymentMethod: PaymentMethod;
  /** Valor em reais (BRL) */
  readonly amountBRL: number;
  /** Data de vencimento (YYYY-MM-DD) */
  readonly dueDate: string;
  /** Data de liquidação (YYYY-MM-DD), quando já paga */
  readonly paidAt?: string;
  readonly status: InvoiceStatus;
  /** Link oficial do PDF do boleto (Conta Azul / Receba Fácil) */
  readonly boletoUrl?: string;
  /** Linha digitável do boleto bancário */
  readonly boletoBarcode?: string;
  /** Código PIX Copia e Cola */
  readonly pixCopyPaste?: string;
}

/**
 * Documento disponibilizado no Painel do Cliente (Contrato, IPTU, Viabilidade)
 * ou enviado pelo cliente durante o onboarding (RG/CNH, Contrato Social).
 */
export interface CompanyDocument {
  readonly id: string;
  readonly title: string;
  readonly category: "contract" | "iptu" | "viability" | "kyc";
  readonly status: "available" | "pending_signature" | "under_review";
  readonly updatedAt: string;
  readonly fileSizeLabel: string;
  readonly downloadUrl?: string;
}

/**
 * Correspondência física recebida na recepção da SC-401.
 */
export interface CorrespondenceItem {
  readonly id: string;
  readonly senderName: string;
  readonly receivedAt: string;
  readonly category: "fiscal" | "bank" | "general";
  readonly whatsappNotified: boolean;
  readonly status: "awaiting_pickup" | "scanned" | "delivered";
}

/**
 * Estrutura agregada consumida pelo Painel do Cliente (`/painel`).
 */
export interface ClientDashboardData {
  readonly user: UserAccount;
  readonly invoices: readonly InvoiceItem[];
  readonly documents: readonly CompanyDocument[];
  readonly correspondences: readonly CorrespondenceItem[];
}
