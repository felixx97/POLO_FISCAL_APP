/**
 * @file src/components/landing/Hero.tsx
 * @description Seção Hero Mobile-First com banner cinematográfico no celular
 * e grade editorial de duas colunas no desktop — usando apenas UM `<h1>` (SEO)
 * e apenas UM `<video>` (performance e economia de banda móvel).
 *
 * - Mobile (< lg): Card arredondado (`rounded-[28px]`) com o vídeo da fachada
 *   High Tech Floripa (SC-401, 4190) em loop no fundo, degradê de alto contraste
 *   e tipografia com respiro lateral amplo, estilo aplicativo nativo.
 * - Desktop (>= lg): Split editorial limpo (copy à esquerda + moldura vertical
 *   do vídeo à direita).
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
    detail: "IPTU, AVCB e Habite-se após pagamento",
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
    <section className="relative border-b border-slate-200/80 bg-[#F8FAFC] lg:bg-architectural-grid">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_top,transparent_22%,#F8FAFC_84%)] lg:block"
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-4 sm:px-6 sm:pb-16 sm:pt-8 lg:px-8 lg:pb-20 lg:pt-16">
        {/*
          Mobile: Banner cinematográfico único (vídeo no fundo + texto sobreposto com respiro amplo).
          Desktop: Grade de 12 colunas (copy à esquerda + moldura vertical à direita).
        */}
        <div className="relative flex min-h-[590px] flex-col justify-end overflow-hidden rounded-[28px] bg-[#090D16] shadow-soft-lg sm:min-h-[620px] lg:grid lg:min-h-0 lg:grid-cols-12 lg:items-center lg:gap-12 lg:overflow-visible lg:rounded-none lg:bg-transparent lg:shadow-none">
          {/* Camada de Vídeo (fundo do banner no mobile | coluna direita no desktop) */}
          <div className="absolute inset-0 z-0 lg:relative lg:inset-auto lg:order-2 lg:col-span-5">
            <div className="relative h-full w-full overflow-hidden lg:ml-auto lg:mr-0 lg:aspect-[4/5] lg:max-w-[365px] lg:rounded-2xl lg:border lg:border-slate-200/80 lg:bg-[#090D16] lg:shadow-soft-lg">
              <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                poster="/images/fachada-high-tech-sc401.jpg"
                aria-label="Fachada do edifício High Tech Business Center na Rodovia SC-401 em Florianópolis"
                className="h-full w-full object-cover object-center"
              >
                <source
                  src="/videos/fachada-high-tech-sc401.mp4"
                  type="video/mp4"
                />
              </video>

              {/* Degradê cinematográfico no mobile para leitura cristalina + vinheta suave no desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/75 via-[52%] to-[#090D16]/25 lg:inset-x-0 lg:top-auto lg:h-28 lg:from-[#090D16]/85 lg:via-[#090D16]/35 lg:to-transparent"
              />

              {/* Barra superior no Mobile (localização + pause) | Barra inferior no Desktop */}
              <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 text-white lg:bottom-0 lg:top-auto lg:items-end">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#090D16]/45 px-3 py-1.5 backdrop-blur-md lg:block lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                      aria-hidden="true"
                    />
                    <span className="lg:hidden">SC-401, 4190 · Floripa</span>
                    <span className="hidden lg:inline">
                      Sede Real · Saco Grande
                    </span>
                  </p>
                  <p className="mt-0.5 hidden text-sm font-semibold tracking-tight text-white lg:block">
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
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#090D16]/45 text-white backdrop-blur-md transition-colors hover:bg-[#090D16]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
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
          </div>

          {/* Camada de Conteúdo (base do banner no mobile | coluna esquerda no desktop) */}
          <div className="relative z-10 px-6 pb-6 pt-44 sm:px-8 sm:pb-8 sm:pt-52 lg:order-1 lg:col-span-7 lg:p-0">
            <ScrollReveal>
              <p className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:inline-flex">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                SC-401, 4190 · High Tech Floripa
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={40}>
              <h1 className="text-[1.65rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-white sm:text-4xl lg:mt-3.5 lg:text-[2.95rem] lg:leading-[1.1] lg:text-[#090D16]">
                Endereço Fiscal em Florianópolis para{" "}
                <span className="text-[#60A5FA] lg:text-[#2563EB]">
                  abrir ou regularizar seu CNPJ.
                </span>
              </h1>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <p className="mt-3.5 text-[14px] leading-relaxed text-slate-200/95 sm:text-base lg:mt-4 lg:max-w-xl lg:text-[17px] lg:text-slate-600">
                Registre sua empresa no polo tecnológico da SC-401 com contrato
                digital, documentação para Junta Comercial e opção de Inscrição
                Estadual. Contratação 100% online, sem fiador e com gestão de
                correspondências via WhatsApp.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={140}>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center lg:mt-7 lg:gap-3">
                <Button
                  asChild
                  size="lg"
                  className="h-12 w-full rounded-xl bg-[#2563EB] px-6 text-[15px] text-white shadow-lg shadow-[#2563EB]/25 hover:bg-[#1D4ED8] sm:w-auto"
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
                  className="h-11 w-full rounded-xl border-white/25 bg-white/10 px-6 text-[14px] text-white backdrop-blur-md hover:border-white/40 hover:bg-white/20 hover:text-white sm:h-12 sm:w-auto sm:text-[15px] lg:border-slate-300/90 lg:bg-white lg:text-[#090D16] lg:backdrop-blur-none lg:hover:bg-slate-50 lg:hover:text-[#090D16]"
                >
                  <Link href="/painel">
                    Área do Cliente
                    <ArrowUpRight
                      className="h-4 w-4 text-white/75 lg:text-slate-400"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-300 lg:gap-x-5 lg:text-[13px] lg:text-slate-500">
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
        </div>

        {/* Faixa de indicadores com respiro confortável no mobile */}
        <ScrollReveal delayMs={180}>
          <div className="mt-5 grid grid-cols-2 divide-x divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft sm:mt-8 lg:mt-14 lg:grid-cols-4 lg:divide-y-0">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="p-4 sm:p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400 sm:text-[11px]">
                  {metric.label}
                </p>
                <p className="mt-1.5 font-display text-xl font-extrabold tracking-tight tabular-nums text-[#090D16] sm:text-3xl">
                  {metric.value}
                  {metric.suffix && (
                    <span className="text-xs font-medium text-slate-500 sm:text-sm">
                      {metric.suffix}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
