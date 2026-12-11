/**
 * @file src/lib/utils.ts
 * @description Utilitários globais compartilhados por toda a aplicação Sede401.
 * Inclui a função padrão `cn` do Shadcn/UI para composição segura de classes Tailwind
 * e formatadores de moeda brasileira (BRL) consistentes para uso com `tabular-nums`.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina condicionalmente classes CSS (`clsx`) e resolve conflitos do Tailwind CSS (`tailwind-merge`).
 * Exemplo: `cn("px-4 py-2", isActive && "bg-blue-600", className)`
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formata um valor numérico para moeda brasileira (Real — R$).
 *
 * @param amount Valor em reais (ex.: 89 ou 43572)
 * @param options.showCents Define se os centavos devem ser exibidos (padrão: true)
 * @returns String formatada segundo `pt-BR` (ex.: "R$ 89,00" ou "R$ 43.572")
 */
export function formatBRL(
  amount: number,
  options: { showCents?: boolean } = {}
): string {
  const { showCents = true } = options;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(amount);
}
