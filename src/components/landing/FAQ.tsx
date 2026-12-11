/**
 * @file src/components/landing/FAQ.tsx
 * @description Seção de Perguntas Frequentes (FAQ) em layout editorial de duas
 * colunas no desktop (título fixo à esquerda + acordeão hairline à direita) e
 * empilhamento limpo no mobile.
 */

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { FAQ_ITEMS } from "@/data/plans";

export function FAQ() {
  return (
    <section
      id="duvidas"
      aria-labelledby="duvidas-heading"
      className="scroll-mt-20 border-t border-slate-200/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Coluna editorial esquerda */}
          <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
              05 / Dúvidas
            </p>
            <h2
              id="duvidas-heading"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
            >
              Perguntas frequentes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Tudo o que você e seu contador precisam saber sobre regularização
              na JUCESC, Prefeitura de Florianópolis, SEF-SC e correspondências.
            </p>
          </ScrollReveal>

          {/* Coluna acordeão direita */}
          <ScrollReveal delayMs={80} className="lg:col-span-8">
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-2 shadow-soft sm:px-7">
              <Accordion
                type="single"
                collapsible
                defaultValue={FAQ_ITEMS[0]?.id}
                className="w-full"
              >
                {FAQ_ITEMS.map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger>{item.question}</AccordionTrigger>
                    <AccordionContent>{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
