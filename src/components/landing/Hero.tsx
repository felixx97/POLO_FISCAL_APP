/**
 * @file src/components/landing/Hero.tsx
 * @description Seção Hero enxuta e direta da PoloFiscal com vídeo em loop automático
 * da fachada real do High Tech Business Center (SC-401, nº 4190 · Florianópolis).
 *
 * Copy calibrada para leitura instantânea em 2 segundos (título em 2 linhas e
 * subtítulo conciso), mantendo o foco na conversão e na credibilidade real da sede.
 */

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

const HERO_METRICS = [
  {
    label: "Mensalidade",
    value: "R$ 89",
    suffix: "/mês",
    detail: "Sem fiador nem adesão",
  },
  {
    label: "Liberação do kit",
    value: "24h",
    suffix: " úteis",
    detail: "Contrato + cópia do IPTU",
  },
  {
    label: "Economia anual",
    value: "R$ 43 mil",
    suffix: "+",
    detail: "Vs. sala física na SC-401",
  },
  {
    label: "Homologação",
    value: "SEF-SC",
    suffix: "",
    detail: "JUCESC, Prefeitura e ICMS",
  },
] as const;

export function Hero() {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  return (
    <section className="relative border-b border-slate-200/80 bg-[#F8FAFC] bg-architectural-grid">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_22%,#F8FAFC_84%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-18 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Coluna Editorial Enxuta */}
          <div className="lg:col-span-7">
            <ScrollReveal>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                SC-401, 4190 · High Tech Floripa
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={40}>
              <h1 className="mt-3.5 text-[1.9rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#090D16] sm:text-4xl lg:text-[2.95rem]">
                Endereço Fiscal em Florianópolis para{" "}
                <span className="text-[#2563EB]">
                  abrir ou regularizar seu CNPJ.
                </span>
              </h1>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Registre sua empresa no polo tecnológico da SC-401 com contrato
                digital, documentação para Junta Comercial e opção de Inscrição
                Estadual. Contratação 100% online, sem fiador e com gestão de
                correspondências via WhatsApp.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={140}>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="h-12 w-full rounded-xl bg-[#2563EB] px-6 text-[15px] hover:bg-[#1D4ED8] sm:w-auto"
                >
                  <a href="#planos">
                    Escolher meu plano
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 w-full rounded-xl border-slate-300/90 bg-white px-6 text-[15px] text-[#090D16] hover:bg-slate-50 sm:w-auto"
                >
                  <Link href="/painel">
                    Área do Cliente
                    <ArrowUpRight
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    className="h-3.5 w-3.5 text-[#10B981]"
                    aria-hidden="true"
                  />
                  JUCESC, Prefeitura e SEF-SC
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    className="h-3.5 w-3.5 text-[#10B981]"
                    aria-hidden="true"
                  />
                  Aviso de cartas no WhatsApp
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Vídeo em loop da Fachada High Tech SC-401 */}
          <ScrollReveal delayMs={120} className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-2xl border border-slate-200/80 bg-[#090D16] shadow-soft-lg lg:ml-auto lg:mr-0">
              <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                poster="/images/fachada-high-tech-sc401.jpg"
                aria-label="Fachada do edifício High Tech Business Center na Rodovia SC-401 em Florianópolis"
                className="h-full w-full object-cover"
              >
                <source
                  src="/videos/fachada-high-tech-sc401.mp4"
                  type="video/mp4"
                />
              </video>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090D16]/85 via-[#090D16]/35 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                <div>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                      aria-hidden="true"
                    />
                    Sede Real · Saco Grande
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tracking-tight text-white">
                    High Tech Floripa · SC-401, 4190
                  </p>
                </div>

                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={
                    isPlaying
                      ? "Pausar vídeo da fachada"
                      : "Reproduzir vídeo da fachada"
                  }
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play
                      className="h-3.5 w-3.5 translate-x-[1px]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Faixa de indicadores */}
        <ScrollReveal delayMs={180}>
          <div className="mt-10 grid grid-cols-2 divide-x divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft sm:mt-14 lg:grid-cols-4 lg:divide-y-0">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  {metric.label}
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight tabular-nums text-[#090D16] sm:text-3xl">
                  {metric.value}
                  {metric.suffix && (
                    <span className="text-sm font-medium text-slate-500">
                      {metric.suffix}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{metric.detail}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
