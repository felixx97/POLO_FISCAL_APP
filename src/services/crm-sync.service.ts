/**
 * @file src/services/crm-sync.service.ts
 * @description Serviço de integração financeira/CRM usando o **Padrão Adapter**,
 * atualizado para a **API v2 da Conta Azul** (`https://api-v2.contaazul.com`).
 *
 * ARQUITETURA DE SINCRONIZAÇÃO COM A CONTA AZUL:
 * ----------------------------------------------------------------------------
 * 1. Autenticação OAuth 2.0 (Authorization Code):
 *    - `access_token` (~1h) e `refresh_token` ficam persistidos criptografados
 *      na tabela `conta_azul_tokens` do banco MySQL (`database/schema.sql`).
 * 2. Fluxo de Compra no Sede401:
 *    - `upsertCustomer()` -> cria/atualiza cliente em `/v1/pessoas`
 *    - `syncSubscription()` -> cria contrato recorrente ou venda no plano escolhido
 *    - `generateCharge()` -> gera cobrança (Cartão de Crédito Recorrente ou Boleto) em `/v1/financeiro/eventos-financeiros/contas-a-receber/gerar-cobranca`
 * 3. Painel do Cliente (`/painel`):
 *    - `listCustomerInvoices()` -> consulta parcelas/boletos na Conta Azul e
 *      atualiza o espelho na tabela `invoices` do MySQL (pois a Conta Azul
 *      ainda não oferece webhooks nativos, usando delta sync / polling).
 */

import type { InvoiceItem } from "@/types/billing";
import type { PlanSubscription } from "@/types/plan";
import type {
  ExternalCrmReference,
  LeadCheckoutIntent,
  UserAccount,
} from "@/types/user";

export interface CrmSyncResult<TData = ExternalCrmReference> {
  readonly success: boolean;
  readonly data?: TData;
  readonly errorMessage?: string;
  readonly errorCode?: string;
}

export interface ICrmSyncAdapter {
  readonly providerName: "conta_azul" | "mock";

  /** Cria ou atualiza o cadastro da empresa/cliente no módulo Pessoas */
  upsertCustomer(user: UserAccount): Promise<CrmSyncResult<ExternalCrmReference>>;

  /** Cria a assinatura mensal/anual ou venda recorrente na Conta Azul */
  syncSubscription(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<ExternalCrmReference>>;

  /** Gera cobrança integrada (Cartão Recorrente ou Boleto) e retorna os dados para o checkout/painel */
  generateCharge(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<InvoiceItem>>;

  /** Sincroniza status de boletos/faturas de um cliente (para alimentar o Painel `/painel`) */
  listCustomerInvoices(
    externalCustomerId: string
  ): Promise<CrmSyncResult<readonly InvoiceItem[]>>;

  /** Registra pré-cadastro / intenção de contratação da Landing Page */
  registerLeadIntent(
    lead: LeadCheckoutIntent
  ): Promise<CrmSyncResult<{ leadReferenceId: string }>>;
}

export interface ContaAzulAdapterConfig {
  /** URL base oficial da API v2: "https://api-v2.contaazul.com" */
  readonly apiBaseUrl: string;
  readonly clientId: string;
  readonly clientSecret: string;
  readonly accessToken?: string;
}

/**
 * ----------------------------------------------------------------------------
 * ADAPTADOR CONCRETO: CONTA AZUL API v2
 * ----------------------------------------------------------------------------
 * Pronto para receber os tokens OAuth 2.0 da tabela `conta_azul_tokens` (MySQL).
 */
export class ContaAzulCrmAdapter implements ICrmSyncAdapter {
  public readonly providerName = "conta_azul" as const;

  constructor(private readonly config: ContaAzulAdapterConfig) {}

  /** Endpoint previsto: POST `${apiBaseUrl}/v1/pessoas` */
  public async upsertCustomer(
    user: UserAccount
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    void user;
    void this.config;

    return {
      success: false,
      errorCode: "CONTA_AZUL_TOKEN_PENDING",
      errorMessage:
        "Conecte a conta Conta Azul Pro via OAuth 2.0 para sincronizar Pessoas na API v2.",
    };
  }

  /** Endpoint previsto: POST `${apiBaseUrl}/v1/contratos` ou `/v1/venda` */
  public async syncSubscription(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    void user;
    void subscription;

    return {
      success: false,
      errorCode: "CONTA_AZUL_TOKEN_PENDING",
      errorMessage:
        "Conecte a conta Conta Azul Pro via OAuth 2.0 para registrar contratos recorrentes.",
    };
  }

  /** Endpoint previsto: POST `${apiBaseUrl}/v1/financeiro/eventos-financeiros/contas-a-receber/gerar-cobranca` */
  public async generateCharge(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<InvoiceItem>> {
    void user;
    void subscription;

    return {
      success: false,
      errorCode: "CONTA_AZUL_TOKEN_PENDING",
      errorMessage:
        "Geração de cobrança (Cartão Recorrente / Boleto) via Conta Azul pendente de autorização OAuth 2.0.",
    };
  }

  /** Endpoint previsto: GET `${apiBaseUrl}/v1/financeiro/eventos-financeiros/contas-a-receber/buscar` */
  public async listCustomerInvoices(
    externalCustomerId: string
  ): Promise<CrmSyncResult<readonly InvoiceItem[]>> {
    void externalCustomerId;

    return {
      success: false,
      errorCode: "CONTA_AZUL_TOKEN_PENDING",
      errorMessage:
        "Consulta de faturas na API v2 pendente de autorização OAuth 2.0.",
    };
  }

  public async registerLeadIntent(
    lead: LeadCheckoutIntent
  ): Promise<CrmSyncResult<{ leadReferenceId: string }>> {
    void lead;

    return {
      success: false,
      errorCode: "CONTA_AZUL_TOKEN_PENDING",
      errorMessage:
        "Registro de pré-cadastro na Conta Azul pendente de autorização OAuth 2.0.",
    };
  }
}

/**
 * ----------------------------------------------------------------------------
 * ADAPTADOR DE DESENVOLVIMENTO (MOCK)
 * ----------------------------------------------------------------------------
 */
export class MockCrmSyncAdapter implements ICrmSyncAdapter {
  public readonly providerName = "mock" as const;

  public async upsertCustomer(
    user: UserAccount
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    return {
      success: true,
      data: {
        provider: "mock",
        externalCustomerId: `mock_pessoa_${user.id}`,
        lastSyncedAt: new Date().toISOString(),
      },
    };
  }

  public async syncSubscription(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    return {
      success: true,
      data: {
        provider: "mock",
        externalCustomerId:
          user.crmReference?.externalCustomerId ?? `mock_pessoa_${user.id}`,
        externalContractId: `mock_contrato_${subscription.subscriptionId}`,
        lastSyncedAt: new Date().toISOString(),
      },
    };
  }

  public async generateCharge(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<InvoiceItem>> {
    void user;
    return {
      success: true,
      data: {
        id: `inv_mock_${Date.now()}`,
        contaAzulChargeId: `mock_cobranca_${Date.now()}`,
        competenceLabel:
          subscription.billingCycle === "annual"
            ? "Anuidade Sede401"
            : "Mensalidade Atual",
        billingCycle: subscription.billingCycle,
        paymentMethod: "credit_card_recurring",
        amountBRL: subscription.amountBRL,
        dueDate: subscription.nextDueDate ?? new Date().toISOString().slice(0, 10),
        status: "open",
        cardSummary: "Cartão de crédito recorrente",
        boletoBarcode:
          "34191.79001 01043.510047 91020.150008 4 99280000008900",
      },
    };
  }

  public async listCustomerInvoices(
    externalCustomerId: string
  ): Promise<CrmSyncResult<readonly InvoiceItem[]>> {
    void externalCustomerId;
    return { success: true, data: [] };
  }

  public async registerLeadIntent(
    lead: LeadCheckoutIntent
  ): Promise<CrmSyncResult<{ leadReferenceId: string }>> {
    return {
      success: true,
      data: {
        leadReferenceId: `mock_lead_${lead.selectedPlanId}_${Date.now()}`,
      },
    };
  }
}

export class CrmSyncService {
  constructor(private readonly adapter: ICrmSyncAdapter) {}

  public get activeProvider(): "conta_azul" | "mock" {
    return this.adapter.providerName;
  }

  public async syncCustomer(
    user: UserAccount
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    return this.adapter.upsertCustomer(user);
  }

  public async syncCustomerSubscription(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<ExternalCrmReference>> {
    return this.adapter.syncSubscription(user, subscription);
  }

  public async generateInvoiceCharge(
    user: UserAccount,
    subscription: PlanSubscription
  ): Promise<CrmSyncResult<InvoiceItem>> {
    return this.adapter.generateCharge(user, subscription);
  }

  public async fetchInvoices(
    externalCustomerId: string
  ): Promise<CrmSyncResult<readonly InvoiceItem[]>> {
    return this.adapter.listCustomerInvoices(externalCustomerId);
  }

  public async trackLeadIntent(
    lead: LeadCheckoutIntent
  ): Promise<CrmSyncResult<{ leadReferenceId: string }>> {
    return this.adapter.registerLeadIntent(lead);
  }
}

export function createCrmSyncService(accessToken?: string): CrmSyncService {
  const clientId = process.env.CONTA_AZUL_CLIENT_ID;
  const clientSecret = process.env.CONTA_AZUL_CLIENT_SECRET;
  const apiBaseUrl =
    process.env.CONTA_AZUL_API_BASE_URL ?? "https://api-v2.contaazul.com";

  if (clientId && clientSecret) {
    return new CrmSyncService(
      new ContaAzulCrmAdapter({
        apiBaseUrl,
        clientId,
        clientSecret,
        accessToken,
      })
    );
  }

  return new CrmSyncService(new MockCrmSyncAdapter());
}
