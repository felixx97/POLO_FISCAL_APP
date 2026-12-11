/**
 * @file src/components/ui/badge.tsx
 * @description Componente de selo/badge no padrão Shadcn/UI para destacar status,
 * localização estratégica (SC-401), recomendações de plano e selos de economia.
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#2563EB]/20 bg-[#2563EB]/10 text-[#1D4ED8]",
        emerald: "border-[#10B981]/25 bg-[#10B981]/10 text-[#047857]",
        neutral: "border-slate-200/80 bg-white text-slate-700 shadow-2xs",
        dark: "border-slate-800 bg-slate-900 text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
