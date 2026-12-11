/**
 * @file src/components/landing/PlanSelector.tsx
 * @description Seletor interativo de planos com dupla filtragem:
 * 1. Perfil da empresa: "Prestador de Serviços / TI / Consultoria" vs. "Comércio / E-commerce (IE)"
 * 2. Ciclo de pagamento: "Mensal" vs. "Anual (10% OFF)" — alinhado às faturas do Painel do Cliente.
 *
 * Estética limpa de alto contraste: destaque cirúrgico no plano recomendado sem
 * poluição visual, mantendo o fluxo de pré-contratação conectado ao modelo `LeadCheckoutIntent`.
 */

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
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

export function PlanSelector() {
  const [selectedProfileId, setSelectedProfileId] =
    React.useState<BusinessProfileId>("servicos");
  const [billingCycle, setBillingCycle] =
    React.useState<BillingCycle>("monthly");

  const [checkoutPlan, setCheckoutPlan] = React.useState<FiscalPlan | null>(
    null
  );
  const [submittedIntent, setSubmittedIntent] =
    React.useState<LeadCheckoutIntent | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [whatsappNumber, setWhatsappNumber] = React.useState("");
  const [legalNature, setLegalNature] =
    React.useState<CompanyLegalNature>("SLU");

  const activeProfile =
    BUSINESS_PROFILES.find((profile) => profile.id === selectedProfileId) ??
    BUSINESS_PROFILES[0];

  function openCheckoutForPlan(plan: FiscalPlan) {
    setSubmittedIntent(null);
    setCheckoutPlan(plan);
  }

  function handleCheckoutSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkoutPlan) return;

    const payload: LeadCheckoutIntent = {
      fullName: fullName.trim(),
      email: email.trim(),
      whatsappNumber: whatsappNumber.trim(),
      selectedPlanId: checkoutPlan.id,
      businessProfile: selectedProfileId,
      legalNature,
      billingCycle,
    };

    setSubmittedIntent(payload);
  }

  return (
    <section
      id="planos"
      aria-labelledby="planos-heading"
      className="scroll-mt-20 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* Cabeçalho editorial assimétrico */}
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                01 / Planos
              </p>
              <h2
                id="planos-heading"
                className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
              >
                Estrutura fiscal sob medida para o seu CNAE.
              </h2>
            </div>

            {/* Controle tátil Mensal vs Anual */}
            <div
              role="group"
              aria-label="Ciclo de cobrança"
              className="inline-flex w-full rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs sm:w-auto"
            >
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={cn(
                  "flex-1 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:flex-none",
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
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:flex-none",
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

        {/* Seletor de Perfil (Mobile-First segmentado) */}
        <ScrollReveal delayMs={80}>
          <div className="mt-8">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Escolha o perfil da sua empresa
            </p>
            <div
              role="radiogroup"
              aria-label="Selecione o perfil da sua empresa"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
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
                      "flex min-h-16 flex-col items-start rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer sm:p-5",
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
              <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                <span className="font-semibold text-[#059669]">
                  Recomendação:{" "}
                </span>
                {activeProfile.recommendationReason}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Grade de Planos */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {FISCAL_PLANS.map((plan, index) => {
            const isRecommended = activeProfile?.recommendedPlanId === plan.id;
            const displayedPrice =
              billingCycle === "monthly"
                ? plan.monthlyPriceBRL
                : plan.annualMonthlyEquivalentBRL;

            return (
              <ScrollReveal key={plan.id} delayMs={index * 90}>
                <article
                  className={cn(
                    "flex h-full flex-col justify-between rounded-2xl border bg-white p-6 transition-all duration-300 sm:p-8",
                    isRecommended
                      ? "border-[#090D16] shadow-soft-lg ring-1 ring-[#090D16]/10"
                      : "border-slate-200/80 shadow-soft opacity-95 hover:border-slate-300"
                  )}
                >
                  <div>
                    {/* Cabeçalho do card */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-[11px] font-semibold uppercase tracking-[0.12em]",
                          isRecommended ? "text-[#059669]" : "text-slate-400"
                        )}
                      >
                        {isRecommended
                          ? `● ${plan.recommendedBadgeLabel}`
                          : plan.includesStateRegistration
                            ? "Comércio · ICMS"
                            : "Serviços · NFS-e"}
                      </span>

                      {billingCycle === "annual" && (
                        <span className="rounded-md bg-[#10B981]/10 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#047857]">
                          {formatBRL(plan.annualTotalBRL)}/ano
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#090D16]">
                      {plan.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {plan.tagline}
                    </p>

                    {/* Preço com alinhamento tabular */}
                    <div className="mt-6 border-y border-slate-100 py-5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-4xl font-extrabold tracking-tight tabular-nums text-[#090D16]">
                          {formatBRL(displayedPrice)}
                        </span>
                        <span className="text-sm font-medium text-slate-500">
                          /mês
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {billingCycle === "annual"
                          ? `Cobrança anual única de ${formatBRL(plan.annualTotalBRL)} via Boleto ou PIX`
                          : plan.priceNote}
                      </p>
                    </div>

                    {/* Lista de recursos */}
                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature.id}
                          className="flex items-start gap-3 text-sm leading-relaxed"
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
                  <div className="mt-8">
                    <Button
                      type="button"
                      size="lg"
                      variant={isRecommended ? "default" : "outline"}
                      className={cn(
                        "h-12 w-full rounded-xl text-[15px]",
                        isRecommended
                          ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
                          : "border-slate-300 text-[#090D16] hover:bg-slate-50"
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

      {/* Modal de pré-contratação conectado ao fluxo do Conta Azul */}
      <Dialog
        open={checkoutPlan !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCheckoutPlan(null);
            setSubmittedIntent(null);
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
                  Informe os dados iniciais para gerar seu boleto/PIX via Conta
                  Azul e liberar o acesso ao Painel do Cliente.
                </DialogDescription>
              </DialogHeader>

              {submittedIntent ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm text-emerald-950">
                    <p className="font-bold">Pré-cadastro registrado</p>
                    <p className="mt-1 leading-relaxed text-emerald-900/90">
                      Obrigado, <strong>{submittedIntent.fullName}</strong>. Ao
                      conectar o banco MySQL e a API v2 do Conta Azul, este
                      passo gera automaticamente o boleto/PIX e libera seu
                      contrato no Painel do Cliente.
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

                  <Button type="submit" size="lg" className="mt-2 w-full">
                    Gerar cobrança e continuar
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
