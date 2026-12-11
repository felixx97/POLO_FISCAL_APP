/**
 * @file src/components/landing/HowItWorks.tsx
 * @description Seção "Como Funciona" em grade editorial suíça de 3 passos,
 * com revelação progressiva (stagger) ao rolar a página.
 */

import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { ONBOARDING_STEPS } from "@/data/plans";

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-heading"
      className="scroll-mt-20 border-t border-slate-200/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
              03 / Processo
            </p>
            <h2
              id="como-funciona-heading"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
            >
              Da contratação ao kit JUCESC em três etapas.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Fluxo desenhado para você ou seu contador protocolar a abertura ou
              alteração de endereço sem deslocamentos físicos.
            </p>
          </div>
        </ScrollReveal>

        {/* Grade arquitetônica com divisores hairline */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft md:grid-cols-3 md:divide-x md:divide-y-0">
          {ONBOARDING_STEPS.map((step, index) => (
            <ScrollReveal
              key={step.stepNumber}
              delayMs={index * 90}
              className="flex flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-3xl font-bold tracking-tighter tabular-nums text-[#2563EB]">
                    {step.stepNumber}
                  </span>
                  <span className="rounded-md border border-slate-200/80 bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-medium text-slate-500">
                    {step.estimatedTime}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold text-[#090D16]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
