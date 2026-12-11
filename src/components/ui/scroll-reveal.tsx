/**
 * @file src/components/ui/scroll-reveal.tsx
 * @description Utilitário ultraleve de animação no scroll (< 1 KB, zero libs externas).
 *
 * Usa `IntersectionObserver` nativo do navegador + transição GPU (`opacity` e `translate3d`)
 * definida em `globals.css`, respeitando automaticamente `prefers-reduced-motion`.
 * Ideal para manter Core Web Vitals (LCP/INP/CLS) no topo do Google Lighthouse.
 */

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Atraso em milissegundos para efeito cascata (stagger) em grids */
  readonly delayMs?: number;
  /** Porcentagem visível do elemento para disparar a revelação (padrão: 0.12) */
  readonly threshold?: number;
}

export function ScrollReveal({
  children,
  className,
  delayMs = 0,
  threshold = 0.12,
  style,
  ...props
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Se o navegador não suporta IntersectionObserver, exibe imediatamente
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      className={cn("reveal-base", className)}
      style={{
        transitionDelay: delayMs > 0 ? `${delayMs}ms` : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
