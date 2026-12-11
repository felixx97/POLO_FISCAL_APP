/**
 * @file src/components/landing/Footer.tsx
 * @description Rodapé editorial minimalista da PoloFiscal com logo oficial,
 * CTA final e endereço completo do High Tech Business Center na SC-401.
 */

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Faixa final em alto contraste */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#090D16] p-6 text-white sm:flex-row sm:items-center sm:p-9">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#10B981]">
              Florianópolis · SC-401, 4190
            </p>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Registre sua empresa no Polo Tecnológico sem pagar aluguel físico.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Escolha o plano mensal ou anual, emita sua cobrança online e
              acompanhe tudo pelo Painel do Cliente.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-12 w-full shrink-0 rounded-xl bg-white text-[#090D16] hover:bg-slate-100 sm:w-auto"
          >
            <a href="#planos">
              Contratar Agora
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>

        {/* Grade institucional */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              aria-label="PoloFiscal — Página inicial"
            >
              <Image
                src="/images/logo-polofiscal.png"
                alt="PoloFiscal"
                width={140}
                height={52}
                className="h-9 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Endereço fiscal digital no High Tech Business Center (SC-401) para
              empresas de serviços, tecnologia e e-commerces.
            </p>
            <p className="mt-4 inline-flex items-start gap-1.5 text-xs leading-relaxed font-medium text-slate-500">
              <MapPin
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
              <span>
                Rodovia José Carlos Daux (SC-401), 4190 – Bloco B · High Tech
                Business Center · Saco Grande, Florianópolis/SC · CEP 88032-005
              </span>
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Plataforma
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href="#planos"
                  className="transition-colors hover:text-[#090D16]"
                >
                  Planos e Preços
                </a>
              </li>
              <li>
                <a
                  href="#economia"
                  className="transition-colors hover:text-[#090D16]"
                >
                  Comparativo de Economia
                </a>
              </li>
              <li>
                <a
                  href="#como-funciona"
                  className="transition-colors hover:text-[#090D16]"
                >
                  Como Funciona
                </a>
              </li>
              <li>
                <a
                  href="#espaco"
                  className="transition-colors hover:text-[#090D16]"
                >
                  O Espaço
                </a>
              </li>
              <li>
                <Link
                  href="/painel"
                  className="transition-colors hover:text-[#2563EB]"
                >
                  Painel do Cliente
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Homologação
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>JUCESC · Santa Catarina</li>
              <li>Prefeitura de Florianópolis</li>
              <li>SEF-SC · Inscrição Estadual</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {currentYear} PoloFiscal. Todos os direitos reservados.</p>
          <p>Florianópolis · Santa Catarina · Brasil</p>
        </div>
      </div>
    </footer>
  );
}
