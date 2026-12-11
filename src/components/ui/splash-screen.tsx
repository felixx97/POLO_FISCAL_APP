/**
 * @file src/components/ui/splash-screen.tsx
 * @description Tela de abertura (Splash Screen) nativa do PWA PoloFiscal.
 *
 * Comportamento pensado para experiência de app + SEO:
 * - Aparece suavemente na primeira abertura da sessão (`sessionStorage`), exibindo
 *   a logo oficial PoloFiscal com uma linha de progresso minimalista (~850ms).
 * - Desaparece em fade-out suave e sai do DOM após concluir, não bloqueando
 *   navegações internas nem a leitura do HTML pelo Googlebot.
 * - Respeita `prefers-reduced-motion` automaticamente.
 */

"use client";

import * as React from "react";
import Image from "next/image";

const STORAGE_KEY = "polofiscal_splash_seen";

export function SplashScreen() {
  const [phase, setPhase] = React.useState<"visible" | "fading" | "hidden">(
    "visible"
  );

  React.useEffect(() => {
    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
        setPhase("hidden");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Continua normalmente caso sessionStorage esteja indisponível
    }

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const fadeDelay = prefersReduced ? 220 : 850;
    const hideDelay = prefersReduced ? 320 : 1250;

    const fadeTimer = window.setTimeout(() => setPhase("fading"), fadeDelay);
    const hideTimer = window.setTimeout(() => setPhase("hidden"), hideDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      role="status"
      aria-label="Carregando PoloFiscal"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8FAFC] px-6 transition-opacity duration-400 ease-out ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center animate-[splashIn_0.5s_cubic-bezier(0.16,1,0.3,1)_both]">
        <Image
          src="/images/logo-polofiscal.png"
          alt="PoloFiscal"
          width={220}
          height={81}
          priority
          className="h-auto w-48 sm:w-56"
        />

        {/* Linha de progresso minimalista */}
        <div
          aria-hidden="true"
          className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-slate-200/90"
        >
          <div className="h-full w-full origin-left animate-[splashBar_0.85s_cubic-bezier(0.16,1,0.3,1)_forwards] bg-[#2563EB]" />
        </div>
      </div>
    </div>
  );
}
