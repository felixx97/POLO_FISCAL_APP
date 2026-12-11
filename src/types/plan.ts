/**
 * @file src/types/plan.ts
 * @description Modelos de dados estritamente tipados relacionados aos planos de
 * Endereço Fiscal, perfis de negócio, ciclos de faturamento (mensal e anual),
 * comparativo de economia e assinaturas do Sede401.
 */

export type PlanId = "essencial" | "inscricao-estadual";

export type BusinessProfileId = "servicos" | "comercio";

export type BillingCycle = "monthly" | "annual";

export interface BusinessProfileOption {
  readonly id: BusinessProfileId;
  readonly label: string;
  readonly shortLabel: string;
  readonly shortDescription: string;
  readonly recommendedPlanId: PlanId;
  readonly recommendationReason: string;
}

export interface PlanFeature {
  readonly id: string;
  readonly text: string;
  readonly highlight?: boolean;
}

export interface FiscalPlan {
  readonly id: PlanId;
  readonly name: string;
  readonly tagline: string;
  /** Valor mensal no plano de cobrança mensal (BRL) */
  readonly monthlyPriceBRL: number;
  /** Valor total da anuidade no plano anual com desconto (BRL) */
  readonly annualTotalBRL: number;
  /** Valor equivalente por mês quando pago anualmente (BRL) */
  readonly annualMonthlyEquivalentBRL: number;
  readonly priceNote: string;
  readonly idealForProfiles: readonly BusinessProfileId[];
  readonly includesStateRegistration: boolean;
  readonly features: readonly PlanFeature[];
  readonly ctaLabel: string;
  readonly recommendedBadgeLabel: string;
}

export interface CostLineItem {
  readonly id: string;
  readonly label: string;
  readonly note: string;
  readonly traditionalMonthlyBRL: number;
  readonly sede401MonthlyBRL: number;
}

export interface EconomySummary {
  readonly traditionalMonthlyTotalBRL: number;
  readonly sede401MonthlyStartBRL: number;
  readonly monthlySavingsBRL: number;
  readonly annualSavingsBRL: number;
  readonly savingsPercentage: number;
}

export interface OnboardingStep {
  readonly stepNumber: string;
  readonly title: string;
  readonly description: string;
  readonly estimatedTime: string;
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface PlanSubscription {
  readonly subscriptionId: string;
  readonly planId: PlanId;
  readonly billingCycle: BillingCycle;
  readonly amountBRL: number;
  readonly status: "pending_documents" | "active" | "past_due" | "canceled";
  readonly startedAt: string;
  /** Próxima data de vencimento em formato ISO (YYYY-MM-DD) */
  readonly nextDueDate?: string;
}
