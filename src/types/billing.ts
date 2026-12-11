/**
 * @file src/types/billing.ts
 * @description Tipagem estrita para faturas (cartão de crédito recorrente e boleto)
 * sincronizadas com a API v2 da Conta Azul, documentos fiscais do imóvel
 * (Contrato único, IPTU, AVCB e Habite-se) e correspondências recebidas na SC-401.
 */

import type { BillingCycle } from "./plan";
import type { UserAccount } from "./user";

export type InvoiceStatus = "open" | "paid" | "overdue" | "canceled";

export type PaymentMethod = "credit_card_recurring" | "boleto";

export interface InvoiceItem {
  readonly id: string;
  /** ID da cobrança/parcela retornado pela API v2 da Conta Azul */
  readonly contaAzulChargeId?: string;
  /** Competência exibida ao cliente (ex.: "Dezembro / 2026" ou "Anuidade 2027") */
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
  /** Resumo mascarado do cartão cadastrado na recorrência (ex.: "Visa •••• 4242") */
  readonly cardSummary?: string;
  /** Link seguro para pagamento / fatura na Conta Azul */
  readonly paymentLinkUrl?: string;
  /** Link oficial do PDF do boleto (quando método for boleto) */
  readonly boletoUrl?: string;
  /** Linha digitável do boleto bancário (quando aplicável) */
  readonly boletoBarcode?: string;
}

export interface CompanyDocument {
  readonly id: string;
  readonly title: string;
  readonly category:
    | "contract"
    | "iptu"
    | "avcb"
    | "habite_se"
    | "viability"
    | "kyc";
  readonly status: "available" | "pending_signature" | "under_review";
  readonly updatedAt: string;
  readonly fileSizeLabel: string;
  readonly downloadUrl?: string;
}

export interface CorrespondenceItem {
  readonly id: string;
  readonly senderName: string;
  readonly receivedAt: string;
  readonly category: "fiscal" | "bank" | "general";
  readonly whatsappNotified: boolean;
  readonly status: "awaiting_pickup" | "scanned" | "delivered";
}

export interface ClientDashboardData {
  readonly user: UserAccount;
  readonly invoices: readonly InvoiceItem[];
  readonly documents: readonly CompanyDocument[];
  readonly correspondences: readonly CorrespondenceItem[];
}
