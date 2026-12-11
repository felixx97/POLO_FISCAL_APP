/**
 * @file src/components/landing/EconomyComparison.tsx
 * @description Comparativo financeiro editorial: Sala Comercial na SC-401
 * (~R$ 3.720/mês) vs. Sede401 (a partir de R$ 89/mês).
 *
 * Usa contraste arquitetônico (tabela limpa branca + bloco resumo Obsidiana #090D16)
 * e alinhamento numérico estrito com `tabular-nums`, eliminando excesso de badges.
 */

import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { COST_COMPARISON_ITEMS, ECONOMY_SUMMARY } from "@/data/plans";
import { formatBRL } from "@/lib/utils";

export function EconomyComparison() {
  return (
    <section
      id="economia"
      aria-labelledby="economia-heading"
      className="scroll-mt-20 border-t border-slate-200/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#059669]">
              02 / Economia
            </p>
            <h2
              id="economia-heading"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
            >
              O mesmo endereço na SC-401. Até{" "}
              <span className="tabular-nums text-[#059669]">
                {ECONOMY_SUMMARY.savingsPercentage}% menos
              </span>{" "}
              custo fixo.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Veja a diferença real no fluxo de caixa entre manter uma sala
              física comercial em Florianópolis e operar com o endereço fiscal
              da PoloFiscal.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft lg:grid-cols-12">
            {/* Ledger de custos mensais */}
            <div className="p-6 sm:p-8 lg:col-span-7">
              <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Comparativo mensal estimado
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#090D16]">
                    Sala Comercial Tradicional (SC-401)
                  </h3>
                </div>
                <p className="font-display text-xl font-extrabold tabular-nums text-[#090D16] sm:text-2xl">
                  {formatBRL(ECONOMY_SUMMARY.traditionalMonthlyTotalBRL)}
                  <span className="text-xs font-medium text-slate-400">
                    /mês
                  </span>
                </p>
              </div>

              <dl className="mt-2 divide-y divide-slate-100">
                {COST_COMPARISON_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <dt className="min-w-0">
                      <span className="block font-medium text-[#090D16]">
                        {item.label}
                      </span>
                      <span className="block text-xs text-slate-400">
                        {item.note}
                      </span>
                    </dt>
                    <dd className="shrink-0 font-mono text-sm font-semibold tabular-nums text-slate-600">
                      {formatBRL(item.traditionalMonthlyBRL)}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Comparação proporcional limpa */}
              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Aluguel tradicional</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-700">
                      {formatBRL(ECONOMY_SUMMARY.traditionalMonthlyTotalBRL)}/mês
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-full rounded-full bg-slate-300" />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#090D16]">
                      PoloFiscal (a partir de)
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#059669]">
                      {formatBRL(ECONOMY_SUMMARY.sede401MonthlyStartBRL)}/mês
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[4%] min-w-3 rounded-full bg-[#10B981]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Painel de destaque em Obsidiana (contraste elegante estilo Stripe) */}
            <div className="flex flex-col justify-between bg-[#090D16] p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#10B981]">
                  Economia anual estimada
                </p>
                <p className="mt-3 font-display text-4xl font-extrabold tracking-tight tabular-nums text-white sm:text-5xl">
                  {formatBRL(ECONOMY_SUMMARY.annualSavingsBRL, {
                    showCents: false,
                  })}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  preservados no caixa da sua empresa em 12 meses — o equivalente
                  a{" "}
                  <strong className="font-semibold tabular-nums text-slate-200">
                    {formatBRL(ECONOMY_SUMMARY.monthlySavingsBRL)}/mês
                  </strong>{" "}
                  economizados.
                </p>

                <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                      aria-hidden="true"
                    />
                    <span>Sem contrato de aluguel de 30 meses nem fiador</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                      aria-hidden="true"
                    />
                    <span>Sem condomínio, IPTU extra ou taxa de vistoria</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                      aria-hidden="true"
                    />
                    <span>Boletos mensais ou anuais organizados no Painel</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <Button
                  asChild
                  size="lg"
                  className="h-12 w-full rounded-xl bg-white text-[#090D16] hover:bg-slate-100"
                >
                  <a href="#planos">
                    Começar por R$ 89/mês
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
