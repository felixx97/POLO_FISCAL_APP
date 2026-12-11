/**
 * @file src/types/user.ts
 * @description Modelos de dados estritamente tipados para usuários, empresas
 * contratantes (MEI, LTDA, SLU, etc.), validação documental e rastreamento
 * de sincronização com ERPs/CRMs externos (ex.: Conta Azul API v2).
 */

import type {
  BillingCycle,
  BusinessProfileId,
  PlanId,
  PlanSubscription,
} from "./plan";

export type CompanyLegalNature =
  | "MEI"
  | "SLU"
  | "LTDA"
  | "EI"
  | "SA"
  | "EM_CONSTITUICAO";

export type DocumentVerificationStatus =
  | "awaiting_upload"
  | "under_review"
  | "approved"
  | "rejected";

export type UserRole = "client" | "admin";

export interface CompanyProfile {
  readonly legalName: string;
  readonly tradeName?: string;
  readonly cnpj?: string;
  readonly legalNature: CompanyLegalNature;
  readonly businessProfile: BusinessProfileId;
  readonly stateRegistration?: string;
  readonly municipalRegistration?: string;
  /** Endereço fiscal homologado atribuído na Rodovia SC-401 */
  readonly fiscalAddressFormatted?: string;
}

export interface ExternalCrmReference {
  readonly provider: "conta_azul" | "mock";
  readonly externalCustomerId: string;
  readonly externalContractId?: string;
  readonly lastSyncedAt: string;
}

export interface UserAccount {
  readonly id: string;
  readonly role: UserRole;
  readonly fullName: string;
  readonly email: string;
  readonly whatsappNumber: string;
  readonly cpf: string;
  readonly company: CompanyProfile;
  readonly verificationStatus: DocumentVerificationStatus;
  readonly subscription?: PlanSubscription;
  readonly crmReference?: ExternalCrmReference;
  readonly createdAt: string;
}

export interface LeadCheckoutIntent {
  readonly fullName: string;
  readonly email: string;
  readonly whatsappNumber: string;
  readonly selectedPlanId: PlanId;
  readonly businessProfile: BusinessProfileId;
  readonly legalNature: CompanyLegalNature;
  readonly billingCycle: BillingCycle;
}
