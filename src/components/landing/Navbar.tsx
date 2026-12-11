/**
 * @file src/components/landing/Navbar.tsx
 * @description Cabeçalho editorial minimalista com a logo oficial PoloFiscal,
 * barra hairline de progresso de leitura no scroll e acesso ao Painel do Cliente.
 */

"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#planos", label: "Planos" },
  { href: "#economia", label: "Economia" },
  { href: "#como-funciona", label: "Como Funciona" },
  { href: "#espaco", label: "O Espaço" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrollProgress, setScrollProgress] = React.useState(0);

  React.useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(window.scrollY / docHeight, 1) : 0;
      setScrollProgress(ratio);
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-[#F8FAFC]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
        {/* Logo oficial PoloFiscal */}
        <Link
          href="/"
          className="inline-flex items-center rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          aria-label="PoloFiscal — Página inicial"
        >
          <Image
            src="/images/logo-polofiscal.png"
            alt="PoloFiscal"
            width={136}
            height={50}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        {/* Navegação Desktop */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:text-[#090D16]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Ações Desktop */}
        <div className="hidden items-center gap-2 md:flex">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-9 px-3.5 text-[13px] font-medium text-slate-700"
          >
            <Link href="/painel">
              Entrar
              <ArrowUpRight
                className="h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
            </Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            size="sm"
            className="h-9 rounded-lg bg-[#090D16] px-4 text-[13px] hover:bg-slate-800"
          >
            <a href="#planos">Contratar Agora</a>
          </Button>
        </div>

        {/* Controles Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <Button
            asChild
            variant="secondary"
            size="sm"
            className="h-9 rounded-lg bg-[#090D16] px-3.5 text-xs"
          >
            <a href="#planos">Contratar</a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-lg"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Barra hairline de progresso no scroll */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-[#2563EB] transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-soft md:hidden">
          <nav
            aria-label="Navegação mobile"
            className="flex flex-col divide-y divide-slate-100"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-between text-[15px] font-medium text-slate-800"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-slate-400">↓</span>
              </a>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2">
            <Button
              asChild
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Link href="/painel">Painel do Cliente</Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="w-full rounded-xl bg-[#090D16]"
              onClick={() => setMobileMenuOpen(false)}
            >
              <a href="#planos">Contratar</a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
