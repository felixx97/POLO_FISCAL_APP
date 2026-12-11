/**
 * @file src/components/landing/SpaceShowcase.tsx
 * @description Galeria editorial leve apresentando a estrutura real do High Tech
 * Floripa (SC-401, nº 4190): vídeo de tour pelo espaço + 2 fotografias reais.
 *
 * Engenharia de Performance & Mobile-First:
 * - Todas as 3 mídias compartilham a mesma proporção vertical (`aspect-[3/4]`),
 *   respeitando a orientação nativa (`720x960` do vídeo e fotos verticais) sem cortes bruscos.
 * - O vídeo do tour usa `preload="metadata"` e inicia a reprodução silenciosa
 *   apenas quando entra na tela via `IntersectionObserver` (não atrasa o carregamento inicial!).
 * - No celular: carrossel nativo com `scroll-snap` horizontal contido (deslize suave sem
 *   causar rolagem horizontal na página). No desktop: grade editorial limpa de 3 colunas.
 */

"use client";

import * as React from "react";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export function SpaceShowcase() {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(true);

  // Reproduz automaticamente (mudo) apenas quando o usuário rola até a seção
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          const promise = video.play();
          if (promise !== undefined) {
            promise
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          }
        } else if (!video.paused) {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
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

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  return (
    <section
      id="espaco"
      aria-labelledby="espaco-heading"
      className="scroll-mt-20 border-t border-slate-200/80 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                04 / O Espaço
              </p>
              <h2
                id="espaco-heading"
                className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl"
              >
                Endereço real em um prédio corporativo de alto padrão.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Conheça o High Tech Floripa na Rodovia SC-401, nº 4190 —
                estrutura física pronta para receber correspondências oficiais e
                representar sua marca com credibilidade.
              </p>
            </div>

            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400 md:hidden">
              Deslize para ver →
            </p>
          </div>
        </ScrollReveal>

        {/* Mobile: scroll-snap suave | Desktop: grade editorial limpa de 3 colunas */}
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:mt-10 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
          {/* Card 1: Vídeo Tour pelo Espaço */}
          <ScrollReveal
            delayMs={40}
            className="w-[82vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none"
          >
            <figure className="group flex h-full flex-col">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#090D16] shadow-soft">
                <video
                  ref={videoRef}
                  loop
                  muted={isMuted}
                  playsInline
                  preload="metadata"
                  poster="/images/interior-escritorio-sc401.jpg"
                  aria-label="Tour pelo interior do espaço corporativo High Tech Floripa na SC-401"
                  className="h-full w-full object-cover"
                >
                  <source
                    src="/videos/tour-espaco-sc401.mp4"
                    type="video/mp4"
                  />
                </video>

                {/* Controles discretos no canto inferior */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#090D16]/75 via-[#090D16]/20 to-transparent p-3.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
                    Tour · Interior
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? "Ativar som do tour" : "Silenciar tour"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? "Pausar tour" : "Reproduzir tour"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <figcaption className="mt-3.5">
                <p className="text-sm font-bold text-[#090D16]">
                  Tour pelo ambiente corporativo
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Operação real no Polo Tecnológico SC-401 com recepção ativa em
                  horário comercial.
                </p>
              </figcaption>
            </figure>
          </ScrollReveal>

          {/* Card 2: Foto Fachada High Tech Floripa 4190 */}
          <ScrollReveal
            delayMs={110}
            className="w-[82vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none"
          >
            <figure className="group flex h-full flex-col">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-soft">
                <Image
                  src="/images/fachada-high-tech-sc401.jpg"
                  alt="Fachada envidraçada do edifício High Tech Floripa 4190 na Rodovia SC-401 em Florianópolis"
                  fill
                  sizes="(max-width: 768px) 82vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <figcaption className="mt-3.5">
                <p className="text-sm font-bold text-[#090D16]">
                  Fachada High Tech · SC-401, 4190
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Endereço de prestígio em Florianópolis para constar no seu
                  CNPJ, propostas e notas fiscais.
                </p>
              </figcaption>
            </figure>
          </ScrollReveal>

          {/* Card 3: Foto Interior Escritório */}
          <ScrollReveal
            delayMs={180}
            className="w-[82vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none"
          >
            <figure className="group flex h-full flex-col">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-soft">
                <Image
                  src="/images/interior-escritorio-sc401.jpg"
                  alt="Interior moderno do escritório na SC-401 com estações de trabalho e iluminação arquitetônica"
                  fill
                  sizes="(max-width: 768px) 82vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <figcaption className="mt-3.5">
                <p className="text-sm font-bold text-[#090D16]">
                  Estrutura física homologada
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Ambiente em conformidade para gestão de cartas, notificações
                  fiscais e exigências da SEF-SC.
                </p>
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
