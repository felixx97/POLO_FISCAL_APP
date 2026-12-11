/**
 * @file src/components/dashboard/ClientPortalShell.tsx
 * @description Painel do Cliente Mobile-First PWA do Sede401 (`/painel`).
 *
 * Experiência projetada como aplicativo nativo no celular:
 * - Mobile: barra de navegação fixa inferior (`Resumo`, `Boletos`, `Docs`, `Perfil`)
 *   com alvos de toque confortáveis e zero rolagem horizontal.
 * - Desktop: barra lateral minimalista fixa (240px) + área de trabalho limpa.
 *
 * Funcionalidades integradas ao contrato da API v2 do Conta Azul e MySQL:
 * - Visualização de faturas mensais e anuais (cartão de crédito recorrente e boleto)
 * - Cópia em 1 toque da linha digitável do boleto e status do cartão recorrente
 * - Endereço fiscal homologado na SC-401 com botão de copiar para o contador
 * - Download de documentos (Contrato único, IPTU, AVCB, Habite-se) e log de correspondências
 * - Perfil da empresa, dados fiscais e status de sincronização Conta Azul
 */

"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  CreditCard,
  Download,
  FileText,
  Home,
  Mail,
  Receipt,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatBRL } from "@/lib/utils";
import type { ClientDashboardData, InvoiceItem } from "@/types/billing";

type DashboardTab = "overview" | "invoices" | "documents" | "profile";
type InvoiceFilter = "all" | "open" | "paid";

interface ClientPortalShellProps {
  readonly data: ClientDashboardData;
}

const NAV_TABS: readonly {
  readonly id: DashboardTab;
  readonly label: string;
  readonly shortLabel: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Visão Geral", shortLabel: "Resumo", icon: Home },
  {
    id: "invoices",
    label: "Faturas e Cartão",
    shortLabel: "Faturas",
    icon: Receipt,
  },
  {
    id: "documents",
    label: "Documentos e Cartas",
    shortLabel: "Docs",
    icon: FileText,
  },
  { id: "profile", label: "Perfil e CNPJ", shortLabel: "Perfil", icon: User },
] as const;

function formatDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function ClientPortalShell({ data }: ClientPortalShellProps) {
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("overview");
  const [invoiceFilter, setInvoiceFilter] =
    React.useState<InvoiceFilter>("all");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const openInvoices = data.invoices.filter(
    (inv) => inv.status === "open" || inv.status === "overdue"
  );
  const nextInvoice = openInvoices[0];

  const filteredInvoices = data.invoices.filter((inv) => {
    if (invoiceFilter === "open") {
      return inv.status === "open" || inv.status === "overdue";
    }
    if (invoiceFilter === "paid") {
      return inv.status === "paid";
    }
    return true;
  });

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2200);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard em contexto HTTP
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 text-[#090D16] md:pb-0">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        {/* Sidebar Desktop */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white px-5 py-6 md:flex">
          <div>
            <Link
              href="/"
              className="inline-flex items-center rounded-lg"
              aria-label="PoloFiscal — Página inicial"
            >
              <Image
                src="/images/logo-polofiscal.png"
                alt="PoloFiscal"
                width={132}
                height={49}
                className="h-8 w-auto"
              />
            </Link>

            <div className="mt-6 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <p className="truncate text-xs font-bold text-[#090D16]">
                {data.user.company.tradeName ?? data.user.company.legalName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                {data.user.company.cnpj ?? "CNPJ em abertura"}
              </p>
            </div>

            <nav aria-label="Menu do painel" className="mt-6 space-y-1">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                      isActive
                        ? "bg-[#090D16] text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-[#090D16]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.id === "invoices" && openInvoices.length > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                          isActive
                            ? "bg-[#2563EB] text-white"
                            : "bg-amber-100 text-amber-800"
                        )}
                      >
                        {openInvoices.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-slate-200/80 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#090D16]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar ao site público
            </Link>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar Mobile & Desktop */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-[#F8FAFC]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Voltar para o site"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 md:hidden"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div>
                <h1 className="text-base font-bold tracking-tight text-[#090D16] sm:text-lg">
                  {NAV_TABS.find((t) => t.id === activeTab)?.label}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Sincronização financeira pronta para Conta Azul API v2 + MySQL
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold text-[#047857]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                Sede Ativa
              </span>
            </div>
          </header>

          {/* Faixa informativa discreta (ambiente demonstrativo) */}
          <div className="border-b border-slate-200/70 bg-white px-4 py-2.5 text-xs text-slate-600 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <RefreshCw
                  className="h-3.5 w-3.5 text-[#2563EB]"
                  aria-hidden="true"
                />
                <span>
                  Modo pré-visualização: dados prontos para conectar ao{" "}
                  <strong className="text-[#090D16]">MySQL (Hostinger)</strong>{" "}
                  e boletos reais da{" "}
                  <strong className="text-[#090D16]">Conta Azul</strong>.
                </span>
              </span>
            </div>
          </div>

          {/* Conteúdo Dinâmico por Aba */}
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Cartão de Endereço Fiscal Homologado */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2563EB]">
                        Seu endereço fiscal homologado
                      </p>
                      <p className="mt-2 text-base font-bold leading-snug text-[#090D16] sm:text-lg">
                        {data.user.company.fiscalAddressFormatted}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Envie este endereço ao seu contador junto com o contrato,
                        IPTU, AVCB e Habite-se (liberados após confirmação do
                        pagamento) para protocolo na JUCESC e Prefeitura.
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-10 shrink-0 rounded-xl"
                      onClick={() =>
                        handleCopy(
                          "fiscal-address",
                          data.user.company.fiscalAddressFormatted ?? ""
                        )
                      }
                    >
                      {copiedKey === "fiscal-address" ? (
                        <>
                          <Check
                            className="h-4 w-4 text-[#10B981]"
                            aria-hidden="true"
                          />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copiar endereço
                        </>
                      )}
                    </Button>
                  </div>
                </section>

                {/* Grade de resumo financeiro e operacional */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Próxima Fatura em Aberto */}
                  <section className="rounded-2xl border border-slate-200/80 bg-[#090D16] p-5 text-white shadow-soft sm:p-6 lg:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Próxima fatura (Conta Azul)
                      </p>
                      <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                        Em aberto
                      </span>
                    </div>

                    {nextInvoice ? (
                      <>
                        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            <p className="text-sm text-slate-300">
                              {nextInvoice.competenceLabel}
                            </p>
                            <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-white sm:text-4xl">
                              {formatBRL(nextInvoice.amountBRL)}
                            </p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-400">Vencimento</p>
                            <p className="font-mono text-sm font-semibold tabular-nums text-white">
                              {formatDateBR(nextInvoice.dueDate)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <Button
                            type="button"
                            className="h-11 w-full rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                            onClick={() =>
                              handleCopy(
                                `card-${nextInvoice.id}`,
                                nextInvoice.cardSummary ?? "Cartão recorrente"
                              )
                            }
                          >
                            {copiedKey === `card-${nextInvoice.id}` ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                Cartão recorrente ativo
                              </>
                            ) : (
                              <>
                                <CreditCard className="h-4 w-4" aria-hidden="true" />
                                {nextInvoice.cardSummary ??
                                  "Pagar no cartão recorrente"}
                              </>
                            )}
                          </Button>
                          {nextInvoice.boletoBarcode && (
                            <Button
                              type="button"
                              variant="outline"
                              className="h-11 w-full rounded-xl border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                              onClick={() =>
                                handleCopy(
                                  `barcode-${nextInvoice.id}`,
                                  nextInvoice.boletoBarcode ?? ""
                                )
                              }
                            >
                              {copiedKey === `barcode-${nextInvoice.id}` ? (
                                <>
                                  <Check
                                    className="h-4 w-4 text-[#10B981]"
                                    aria-hidden="true"
                                  />
                                  Linha digitável copiada
                                </>
                              ) : (
                                <>
                                  <Copy className="h-4 w-4" aria-hidden="true" />
                                  Copiar linha do boleto
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="mt-4 text-sm text-slate-300">
                        Nenhuma fatura pendente no momento.
                      </p>
                    )}
                  </section>

                  {/* Resumo da Assinatura e Regularização */}
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6 lg:col-span-5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Status da regularização
                    </p>
                    <ul className="mt-4 space-y-3 text-sm">
                      <li className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-slate-700">
                          <ShieldCheck
                            className="h-4 w-4 text-[#10B981]"
                            aria-hidden="true"
                          />
                          Contrato digital assinado
                        </span>
                        <span className="font-mono text-xs text-[#059669]">
                          OK
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-slate-700">
                          <ShieldCheck
                            className="h-4 w-4 text-[#10B981]"
                            aria-hidden="true"
                          />
                          IPTU, AVCB e Habite-se liberados
                        </span>
                        <span className="font-mono text-xs text-[#059669]">
                          OK
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-slate-700">
                          <Building2
                            className="h-4 w-4 text-[#2563EB]"
                            aria-hidden="true"
                          />
                          Plano ativo
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#090D16]">
                          {formatBRL(data.user.subscription?.amountBRL ?? 89)}
                          /mês
                        </span>
                      </li>
                    </ul>

                    <Button
                      type="button"
                      variant="outline"
                      className="mt-6 w-full rounded-xl"
                      onClick={() => setActiveTab("invoices")}
                    >
                      Ver todos os boletos (Mensal / Anual)
                    </Button>
                  </section>
                </div>

                {/* Últimas Correspondências */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#090D16]">
                      Últimas correspondências na SC-401
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("documents")}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Ver tudo
                    </button>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.correspondences.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <Mail
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-medium text-[#090D16]">
                              {item.senderName}
                            </p>
                            <p className="text-xs text-slate-500">
                              Recebida em {item.receivedAt}
                            </p>
                          </div>
                        </div>
                        <span className="w-fit rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          {item.status === "scanned"
                            ? "Digitalizada · Avisado no WhatsApp"
                            : "Aguardando retirada · Avisado no WhatsApp"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {activeTab === "invoices" && (
              <div className="space-y-5">
                {/* Filtros de Fatura */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1">
                    {(
                      [
                        { id: "all", label: "Todas" },
                        { id: "open", label: "Em aberto" },
                        { id: "paid", label: "Pagas" },
                      ] as const
                    ).map((filter) => (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => setInvoiceFilter(filter.id)}
                        className={cn(
                          "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                          invoiceFilter === filter.id
                            ? "bg-[#090D16] text-white"
                            : "text-slate-600 hover:text-[#090D16]"
                        )}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    Cobranças mensais e anuais via cartão de crédito recorrente
                    ou boleto (Conta Azul)
                  </p>
                </div>

                {/* Lista de Faturas */}
                <div className="space-y-3">
                  {filteredInvoices.map((invoice: InvoiceItem) => (
                    <article
                      key={invoice.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#090D16]">
                              {invoice.competenceLabel}
                            </span>
                            <span className="rounded border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600">
                              {invoice.billingCycle === "annual"
                                ? "Anual"
                                : "Mensal"}
                            </span>
                            <span
                              className={cn(
                                "rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                invoice.status === "paid"
                                  ? "bg-[#10B981]/15 text-[#047857]"
                                  : invoice.status === "overdue"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-800"
                              )}
                            >
                              {invoice.status === "paid"
                                ? "Pago"
                                : invoice.status === "overdue"
                                  ? "Vencido"
                                  : "Em aberto"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            Vencimento:{" "}
                            <span className="font-mono tabular-nums text-slate-700">
                              {formatDateBR(invoice.dueDate)}
                            </span>
                            {invoice.paidAt && (
                              <>
                                {" "}
                                · Liquidado em{" "}
                                <span className="font-mono tabular-nums text-slate-700">
                                  {formatDateBR(invoice.paidAt)}
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <p className="font-display text-xl font-extrabold tabular-nums text-[#090D16]">
                            {formatBRL(invoice.amountBRL)}
                          </p>
                        </div>
                      </div>

                      {/* Ações de pagamento para faturas abertas */}
                      {invoice.status !== "paid" && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                          <Button
                            type="button"
                            size="sm"
                            className="h-9 rounded-lg"
                            onClick={() =>
                              handleCopy(
                                `list-card-${invoice.id}`,
                                invoice.cardSummary ?? "Cartão recorrente"
                              )
                            }
                          >
                            {copiedKey === `list-card-${invoice.id}` ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Recorrência ativa
                              </>
                            ) : (
                              <>
                                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                Cartão recorrente
                              </>
                            )}
                          </Button>
                          {invoice.boletoBarcode && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-9 rounded-lg"
                              onClick={() =>
                                handleCopy(
                                  `list-bar-${invoice.id}`,
                                  invoice.boletoBarcode ?? ""
                                )
                              }
                            >
                              {copiedKey === `list-bar-${invoice.id}` ? (
                                <>
                                  <Check
                                    className="h-3.5 w-3.5 text-[#10B981]"
                                    aria-hidden="true"
                                  />
                                  Código copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  Linha digitável
                                </>
                              )}
                            </Button>
                          )}
                          {invoice.boletoUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-9 rounded-lg text-slate-600"
                              onClick={() =>
                                handleCopy(
                                  `pdf-${invoice.id}`,
                                  invoice.boletoBarcode ?? invoice.id
                                )
                              }
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              Boleto PDF
                            </Button>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "documents" && (
              <div className="space-y-6">
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <h2 className="text-sm font-bold text-[#090D16]">
                    Kit Fiscal Disponível (JUCESC / Prefeitura / SEF-SC)
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <FileText
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#090D16]">
                              {doc.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {doc.fileSizeLabel} · Atualizado em {doc.updatedAt}
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 w-fit rounded-lg"
                          onClick={() => handleCopy(`doc-${doc.id}`, doc.title)}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {copiedKey === `doc-${doc.id}`
                            ? "Pronto (demo)"
                            : "Baixar PDF"}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <h2 className="text-sm font-bold text-[#090D16]">
                    Histórico de Correspondências
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.correspondences.map((item) => (
                      <li key={item.id} className="py-3.5">
                        <p className="text-sm font-medium text-[#090D16]">
                          {item.senderName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.receivedAt} · Alerta enviado para{" "}
                          {data.user.whatsappNumber}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Dados da Empresa
                  </p>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">Razão Social</dt>
                      <dd className="text-right font-semibold text-[#090D16]">
                        {data.user.company.legalName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">CNPJ</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#090D16]">
                        {data.user.company.cnpj ?? "Em abertura"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">Natureza Jurídica</dt>
                      <dd className="font-semibold text-[#090D16]">
                        {data.user.company.legalNature}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">Inscrição Municipal</dt>
                      <dd className="font-mono font-semibold text-[#090D16]">
                        {data.user.company.municipalRegistration ?? "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Inscrição Estadual</dt>
                      <dd className="font-mono font-semibold text-[#090D16]">
                        {data.user.company.stateRegistration ??
                          "Não contratada (Serviços)"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Responsável & Notificações
                  </p>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">Responsável Legal</dt>
                      <dd className="font-semibold text-[#090D16]">
                        {data.user.fullName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">E-mail de acesso</dt>
                      <dd className="font-medium text-[#090D16]">
                        {data.user.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">WhatsApp de cartas</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#090D16]">
                        {data.user.whatsappNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">ID Conta Azul</dt>
                      <dd className="font-mono text-xs text-slate-600">
                        {data.user.crmReference?.externalCustomerId ?? "Pendente"}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Navegação inferior fixa estilo app nativo (Mobile-First PWA) */}
      <nav
        aria-label="Navegação mobile do painel"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex min-h-15 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer",
                  isActive ? "text-[#2563EB]" : "text-slate-500"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
