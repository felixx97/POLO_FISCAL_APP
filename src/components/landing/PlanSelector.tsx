/**
 * @file src/components/landing/PlanSelector.tsx
 * @description Seletor de planos da PoloFiscal otimizado para Mobile-First:
 * - Mobile (`< md`): exibe direto o filtro Mensal / Anual (−10%) e os 2 planos
 *   claros e diretos (sem os 2 botões de perfil acima para não exigir rolagem extra).
 * - Desktop (`>= md`): mantém também o filtro interativo de perfil (Serviços vs.
 *   Comércio/IE) destacando instantaneamente o plano recomendado ao lado.
 * - O formulário de pré-contratação envia para `POST /api/checkout/lead`,
 *   gravando diretamente nas tabelas `users`, `companies` e `subscriptions` do MySQL.
 */

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { BUSINESS_PROFILES, FISCAL_PLANS } from "@/data/plans";
import { cn, formatBRL } from "@/lib/utils";
import type { BillingCycle, BusinessProfileId, FiscalPlan } from "@/types/plan";
import type { CompanyLegalNature, LeadCheckoutIntent } from "@/types/user";

const LEGAL_NATURE_OPTIONS: readonly {
  readonly value: CompanyLegalNature;
  readonly label: string;
}[] = [
  { value: "EM_CONSTITUICAO", label: "Vou abrir meu CNPJ agora" },
  { value: "MEI", label: "MEI (Microempreendedor Individual)" },
  { value: "SLU", label: "SLU (Sociedade Limitada Unipessoal)" },
  { value: "LTDA", label: "LTDA (Sociedade Limitada)" },
  { value: "EI", label: "EI (Empresário Individual)" },
] as const;

interface CheckoutResponseState {
  readonly intent: LeadCheckoutIntent;
  readonly persisted: boolean;
}

export function PlanSelector() {
  const [selectedProfileId, setSelectedProfileId] =
    React.useState<BusinessProfileId>("servicos");
  const [billingCycle, setBillingCycle] =
    React.useState<BillingCycle>("monthly");

  const [checkoutPlan, setCheckoutPlan] = React.useState<FiscalPlan | null>(
    null
  );
  const [submittedState, setSubmittedState] =
    React.useState<CheckoutResponseState | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [whatsappNumber, setWhatsappNumber] = React.useState("");
  const [legalNature, setLegalNature] =
    React.useState<CompanyLegalNature>("SLU");

  const activeProfile =
    BUSINESS_PROFILES.find((profile) => profile.id === selectedProfileId) ??
    BUSINESS_PROFILES[0];

  function openCheckoutForPlan(plan: FiscalPlan) {
    setSubmittedState(null);
    setSubmitError(null);
    setCheckoutPlan(plan);
  }

  async function handleCheckoutSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkoutPlan || isSubmitting) return;

    const payload: LeadCheckoutIntent = {
      fullName: fullName.trim(),
      email: email.trim(),
      whatsappNumber: whatsappNumber.trim(),
      selectedPlanId: checkoutPlan.id,
      businessProfile: checkoutPlan.includesStateRegistration
        ? "comercio"
        : "servicos",
      legalNature,
      billingCycle,
    };

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/checkout/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        persisted?: boolean;
        message?: string;
      };

      if (!response.ok || !result.ok) {
        setSubmitError(
          result.message ?? "Não foi possível enviar sua solicitação."
        );
        return;
      }

      setSubmittedState({
        intent: payload,
        persisted: Boolean(result.persisted),
      });
    } catch {
      setSubmitError("Falha de conexão. Tente novamente em alguns segundos.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="planos"
      aria-labelledby="planos-heading"
      className="scroll-mt-20 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* Cabeçalho + Filtro Mensal / Anual */}
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                01 / Planos
              </p>
              <h2
                id="planos-heading"
                className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
              >
                Escolha o plano ideal para o seu CNPJ.
              </h2>
            </div>

            {/* Controle tátil Mensal vs Anual (mantido no Mobile e Desktop) */}
            <div
              role="group"
              aria-label="Ciclo de cobrança"
              className="inline-flex w-full rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs sm:w-auto"
            >
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={cn(
                  "flex-1 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer sm:flex-none sm:py-2",
                  billingCycle === "monthly"
                    ? "bg-[#090D16] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#090D16]"
                )}
              >
                Mensal
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer sm:flex-none sm:py-2",
                  billingCycle === "annual"
                    ? "bg-[#090D16] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#090D16]"
                )}
              >
                <span>Anual</span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-bold",
                    billingCycle === "annual"
                      ? "bg-[#10B981] text-[#090D16]"
                      : "bg-[#10B981]/15 text-[#047857]"
                  )}
                >
                  −10%
                </span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Seletor de Perfil (exibido apenas no Desktop onde os 2 cards ficam lado a lado) */}
        <ScrollReveal delayMs={60} className="hidden md:block">
          <div className="mt-8">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Filtrar recomendação pelo perfil da empresa
            </p>
            <div
              role="radiogroup"
              aria-label="Selecione o perfil da sua empresa"
              className="grid grid-cols-2 gap-3"
            >
              {BUSINESS_PROFILES.map((profile) => {
                const isSelected = profile.id === selectedProfileId;

                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedProfileId(profile.id)}
                    className={cn(
                      "flex min-h-16 flex-col items-start rounded-2xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer",
                      isSelected
                        ? "border-[#2563EB] bg-white shadow-soft ring-1 ring-[#2563EB]/20"
                        : "border-slate-200/80 bg-white/60 hover:border-slate-300 hover:bg-white"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span
                        className={cn(
                          "text-sm font-bold",
                          isSelected ? "text-[#090D16]" : "text-slate-700"
                        )}
                      >
                        {profile.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isSelected
                            ? "border-[#2563EB] bg-[#2563EB] text-white"
                            : "border-slate-300 bg-white"
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </div>
                    <span className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {profile.shortDescription}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeProfile && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                <span className="font-semibold text-[#059669]">
                  Recomendação:{" "}
                </span>
                {activeProfile.recommendationReason}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Grade de Planos (direto ao ponto no mobile, lado a lado no desktop) */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:mt-8 lg:grid-cols-2 lg:gap-8">
          {FISCAL_PLANS.map((plan, index) => {
            const isRecommendedDesktop =
              activeProfile?.recommendedPlanId === plan.id;
            const displayedPrice =
              billingCycle === "monthly"
                ? plan.monthlyPriceBRL
                : plan.annualMonthlyEquivalentBRL;

            return (
              <ScrollReveal key={plan.id} delayMs={index * 80}>
                <article
                  className={cn(
                    "flex h-full flex-col justify-between rounded-2xl border bg-white p-6 transition-all duration-300 sm:p-8",
                    isRecommendedDesktop
                      ? "border-slate-200/80 shadow-soft md:border-[#090D16] md:shadow-soft-lg md:ring-1 md:ring-[#090D16]/10"
                      : "border-slate-200/80 shadow-soft md:opacity-95 md:hover:border-slate-300"
                  )}
                >
                  <div>
                    {/* Etiqueta do perfil direto no card */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-[11px] font-semibold uppercase tracking-[0.12em]",
                          plan.includesStateRegistration
                            ? "text-[#2563EB]"
                            : "text-[#059669]"
                        )}
                      >
                        {plan.includesStateRegistration
                          ? "● Comércio · E-commerce (IE)"
                          : "● Serviços · TI · Consultoria"}
                      </span>

                      {billingCycle === "annual" && (
                        <span className="rounded-md bg-[#10B981]/10 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#047857]">
                          {formatBRL(plan.annualTotalBRL)}/ano
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#090D16] sm:text-2xl">
                      {plan.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {plan.tagline}
                    </p>

                    {/* Preço tabular */}
                    <div className="mt-5 border-y border-slate-100 py-4 sm:mt-6 sm:py-5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-[#090D16] sm:text-4xl">
                          {formatBRL(displayedPrice)}
                        </span>
                        <span className="text-sm font-medium text-slate-500">
                          /mês
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {billingCycle === "annual"
                          ? `Cobrança anual de ${formatBRL(plan.annualTotalBRL)} no cartão de crédito recorrente ou boleto`
                          : `${plan.priceNote} · Cartão recorrente ou boleto`}
                      </p>
                    </div>

                    {/* Lista de recursos */}
                    <ul className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature.id}
                          className="flex items-start gap-2.5 text-sm leading-relaxed"
                        >
                          <Check
                            className={cn(
                              "mt-1 h-4 w-4 shrink-0",
                              feature.highlight
                                ? "text-[#10B981]"
                                : "text-slate-400"
                            )}
                            aria-hidden="true"
                          />
                          <span
                            className={cn(
                              feature.highlight
                                ? "font-semibold text-[#090D16]"
                                : "text-slate-600"
                            )}
                          >
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA do plano */}
                  <div className="mt-7 sm:mt-8">
                    <Button
                      type="button"
                      size="lg"
                      variant={isRecommendedDesktop ? "default" : "outline"}
                      className={cn(
                        "h-12 w-full rounded-xl text-[15px]",
                        isRecommendedDesktop
                          ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                          : "border-[#090D16] bg-[#090D16] text-white hover:bg-slate-800 md:border-slate-300 md:bg-white md:text-[#090D16] md:hover:bg-slate-50"
                      )}
                      onClick={() => openCheckoutForPlan(plan)}
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Modal de pré-contratação conectado ao MySQL (`/api/checkout/lead`) */}
      <Dialog
        open={checkoutPlan !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCheckoutPlan(null);
            setSubmittedState(null);
            setSubmitError(null);
          }
        }}
      >
        <DialogContent>
          {checkoutPlan && (
            <>
              <DialogHeader>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#059669]">
                  {checkoutPlan.name} ·{" "}
                  <span className="tabular-nums">
                    {billingCycle === "monthly"
                      ? `${formatBRL(checkoutPlan.monthlyPriceBRL)}/mês`
                      : `${formatBRL(checkoutPlan.annualTotalBRL)}/ano`}
                  </span>
                </p>
                <DialogTitle className="mt-1">
                  Reserve seu endereço na SC-401
                </DialogTitle>
                <DialogDescription>
                  Informe seus dados iniciais para registrar seu pedido e
                  liberar o acesso ao Painel do Cliente.
                </DialogDescription>
              </DialogHeader>

              {submittedState ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm text-emerald-950">
                    <p className="font-bold">Solicitação registrada!</p>
                    <p className="mt-1 leading-relaxed text-emerald-900/90">
                      Obrigado,{" "}
                      <strong>{submittedState.intent.fullName}</strong>.{" "}
                      {submittedState.persisted
                        ? "Seus dados já foram gravados com segurança no sistema PoloFiscal. Após a confirmação do pagamento (cartão de crédito recorrente ou boleto), liberamos o contrato digital junto com o IPTU, AVCB e Habite-se."
                        : "Pedido validado em modo demonstração. Após a confirmação do pagamento, o contrato e a documentação completa (IPTU, AVCB e Habite-se) são liberados no Painel do Cliente."}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCheckoutPlan(null)}
                    >
                      Fechar
                    </Button>
                    <Button asChild>
                      <Link href="/painel">Abrir Painel</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleCheckoutSubmit}
                  className="mt-4 space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Nome completo
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex.: Mariana Silva"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#090D16] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-email"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      E-mail
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="mariana@empresa.com.br"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#090D16] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-whatsapp"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      WhatsApp (avisos de correspondência)
                    </label>
                    <input
                      id="lead-whatsapp"
                      type="tel"
                      required
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="(48) 99999-9999"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm tabular-nums text-[#090D16] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-nature"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Natureza jurídica
                    </label>
                    <select
                      id="lead-nature"
                      value={legalNature}
                      onChange={(e) =>
                        setLegalNature(e.target.value as CompanyLegalNature)
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-[#090D16] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    >
                      {LEGAL_NATURE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {submitError && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {submitError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="mt-2 w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Registrando...
                      </>
                    ) : (
                      <>
                        Solicitar contratação
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
