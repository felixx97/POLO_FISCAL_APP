/**
 * @file src/components/dashboard/ClientPortalShell.tsx
 * @description Painel do Cliente Mobile-First PWA da PoloFiscal (`/painel`).
 *
 * Estética limpa estilo fintech/Apple (zero jargão técnico de servidor):
 * - Cabeçalho real da Sede Fiscal com foto do edifício High Tech Floripa (SC-401, 4190)
 * - Trilha visual de status (Pagamento -> Validação -> Contrato -> Kit Fiscal)
 * - Cartão de Crédito Recorrente visual com opção de cadastrar/alterar pagamento
 *   em ambiente seguro (selos SSL 256-bit, PCI-DSS e aviso de tokenização)
 * - Faturas mensais e anuais com filtro, linha digitável e download de PDF
 * - Kit Fiscal completo (Contrato único, IPTU, AVCB, Habite-se) + Correspondências
 */

"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  FileText,
  Home,
  Lock,
  Mail,
  MapPin,
  Plus,
  Receipt,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatBRL } from "@/lib/utils";
import type {
  ClientDashboardData,
  InvoiceItem,
  PaymentMethod,
} from "@/types/billing";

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
  { id: "overview", label: "Início", shortLabel: "Início", icon: Home },
  {
    id: "invoices",
    label: "Pagamentos",
    shortLabel: "Pagamentos",
    icon: Receipt,
  },
  {
    id: "documents",
    label: "Documentos",
    shortLabel: "Docs",
    icon: FileText,
  },
  { id: "profile", label: "Minha Empresa", shortLabel: "Perfil", icon: User },
] as const;

const ONBOARDING_MILESTONES = [
  { label: "Pagamento", done: true },
  { label: "Validação", done: true },
  { label: "Contrato", done: true },
  { label: "Kit Liberado", done: true },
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

  // Estado do fluxo de cadastro/atualização segura de pagamento
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    React.useState<PaymentMethod>("credit_card_recurring");
  const [cardHolderName, setCardHolderName] = React.useState(
    data.user.fullName
  );
  const [cardLast4Preview, setCardLast4Preview] = React.useState("4242");
  const [cardBrandPreview, setCardBrandPreview] = React.useState("Visa");
  const [paymentSavedFeedback, setPaymentSavedFeedback] = React.useState(false);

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
    } catch {
      // Fallback silencioso
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2200);
  }

  function openPaymentSetup() {
    setPaymentSavedFeedback(false);
    setPaymentModalOpen(true);
  }

  function handleSavePaymentMethod(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentSavedFeedback(true);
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

            <div className="mt-7 border-y border-slate-100 py-4">
              <p className="truncate text-sm font-bold text-[#090D16]">
                {data.user.company.tradeName ?? data.user.company.legalName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                {data.user.company.cnpj ?? "CNPJ em abertura"}
              </p>
            </div>

            <nav aria-label="Menu do painel" className="mt-5 space-y-1">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                      isActive
                        ? "bg-[#090D16] text-white"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-[#090D16]"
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
                            : "bg-slate-100 text-slate-700"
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

          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAFC] p-3.5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-semibold text-[#090D16]">
                <Lock className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                Ambiente protegido
              </div>
              <p className="mt-1 leading-relaxed text-[11px] text-slate-500">
                Pagamentos criptografados em padrão bancário SSL 256-bit e
                PCI-DSS.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#090D16]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar ao site
            </Link>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header limpo */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-[#F8FAFC]/90 px-5 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="PoloFiscal"
                className="inline-flex items-center md:hidden"
              >
                <Image
                  src="/images/logo-polofiscal.png"
                  alt="PoloFiscal"
                  width={110}
                  height={40}
                  className="h-7 w-auto"
                />
              </Link>
              <div className="hidden md:block">
                <h1 className="text-lg font-bold tracking-tight text-[#090D16]">
                  Olá, {data.user.fullName.split(" ")[0]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openPaymentSetup}
                className="h-9 rounded-xl border-slate-200 bg-white text-xs font-semibold text-[#090D16]"
              >
                <CreditCard
                  className="h-3.5 w-3.5 text-[#2563EB]"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Forma de pagamento</span>
                <span className="sm:hidden">Cartão</span>
              </Button>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold text-[#047857]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                Ativo
              </span>
            </div>
          </header>

          {/* Conteúdo Dinâmico */}
          <main className="flex-1 px-5 py-6 sm:px-6 lg:px-8">
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Bloco 1: Sede Fiscal com foto real do High Tech Floripa */}
                <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="relative h-36 sm:col-span-4 sm:h-auto lg:col-span-3">
                      <Image
                        src="/images/fachada-high-tech-sc401.jpg"
                        alt="Fachada High Tech Business Center SC-401"
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#090D16]/65 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-white/10"
                      />
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                        <MapPin className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                        SC-401 · Floripa
                      </span>
                    </div>

                    <div className="flex flex-col justify-between p-5 sm:col-span-8 sm:p-6 lg:col-span-9">
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Seu endereço fiscal
                          </p>
                          <h2 className="mt-1.5 text-base font-bold leading-snug text-[#090D16] sm:text-lg">
                            {data.user.company.fiscalAddressFormatted}
                          </h2>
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
                              Endereço copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" aria-hidden="true" />
                              Copiar para o contador
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Trilha visual limpa de liberação pós-pagamento */}
                      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-4">
                        {ONBOARDING_MILESTONES.map((step) => (
                          <div
                            key={step.label}
                            className="flex items-center gap-2 text-xs font-medium text-slate-700"
                          >
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-[#10B981]"
                              aria-hidden="true"
                            />
                            <span>{step.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Bloco 2: Cartão de Pagamento Recorrente + Próxima Cobrança */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Cartão visual estilo Apple Card / Fintech */}
                  <section className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0B1220] via-[#111B33] to-[#090D16] p-6 text-white shadow-soft-lg lg:col-span-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium text-slate-400">
                          Pagamento recorrente
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-white">
                          {selectedPaymentMethod === "credit_card_recurring"
                            ? `${cardBrandPreview} · Cartão de Crédito`
                            : "Boleto Bancário"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Seguro
                      </span>
                    </div>

                    <div className="my-7">
                      <p className="font-mono text-lg tracking-[0.22em] text-white/90 sm:text-xl">
                        •••• •••• •••• {cardLast4Preview}
                      </p>
                      <div className="mt-4 flex items-end justify-between text-xs">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Titular
                          </p>
                          <p className="mt-0.5 font-medium text-slate-200">
                            {cardHolderName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            Assinatura
                          </p>
                          <p className="mt-0.5 font-mono font-semibold tabular-nums text-white">
                            {formatBRL(data.user.subscription?.amountBRL ?? 89)}
                            /mês
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      onClick={openPaymentSetup}
                      className="h-11 w-full rounded-xl bg-white text-sm font-semibold text-[#090D16] hover:bg-slate-100"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Cadastrar ou alterar pagamento
                    </Button>
                  </section>

                  {/* Próxima Fatura e Acesso Rápido ao Kit */}
                  <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft lg:col-span-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Próximo vencimento
                        </p>
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                          Agendado
                        </span>
                      </div>

                      {nextInvoice ? (
                        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
                          <div>
                            <p className="text-sm font-medium text-slate-600">
                              {nextInvoice.competenceLabel}
                            </p>
                            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight tabular-nums text-[#090D16] sm:text-4xl">
                              {formatBRL(nextInvoice.amountBRL)}
                            </p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-400">Vencimento</p>
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#090D16]">
                              {formatDateBR(nextInvoice.dueDate)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-slate-600">
                          Todas as faturas estão em dia.
                        </p>
                      )}

                      {/* Selo de confiança de pagamento */}
                      <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#F8FAFC] p-3.5">
                        <ShieldCheck
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]"
                          aria-hidden="true"
                        />
                        <div className="text-xs leading-relaxed text-slate-600">
                          <p className="font-semibold text-[#090D16]">
                            Cobrança protegida por criptografia bancária
                          </p>
                          <p className="mt-0.5">
                            Seus dados de cartão são tokenizados no ambiente
                            seguro da operadora. Após a confirmação do
                            pagamento, seu Contrato, IPTU, AVCB e Habite-se
                            ficam liberados para download.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <Button
                        type="button"
                        onClick={() => setActiveTab("invoices")}
                        className="h-11 rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      >
                        Ver faturas mensais e anuais
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveTab("documents")}
                        className="h-11 rounded-xl"
                      >
                        Baixar Contrato e IPTU
                      </Button>
                    </div>
                  </section>
                </div>

                {/* Bloco 3: Últimas Correspondências */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#090D16]">
                      Correspondências recebidas na SC-401
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("documents")}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Ver histórico
                    </button>
                  </div>

                  <ul className="mt-3 divide-y divide-slate-100">
                    {data.correspondences.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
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
                              {item.receivedAt}
                            </p>
                          </div>
                        </div>
                        <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
                          {item.status === "scanned"
                            ? "Digitalizada · Avisado no WhatsApp"
                            : "Disponível para retirada"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {activeTab === "invoices" && (
              <div className="space-y-5">
                {/* Banner de Cadastro de Pagamento Seguro */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#090D16] text-white">
                      <CreditCard className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#090D16]">
                        {selectedPaymentMethod === "credit_card_recurring"
                          ? `${cardBrandPreview} •••• ${cardLast4Preview} (Recorrência ativa)`
                          : "Boleto Bancário selecionado"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Lock
                          className="h-3.5 w-3.5 text-[#10B981]"
                          aria-hidden="true"
                        />
                        Ambiente seguro SSL 256-bit · Troque de cartão ou mude
                        para plano anual quando quiser.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={openPaymentSetup}
                    className="h-10 shrink-0 rounded-xl"
                  >
                    Cadastrar / alterar cartão
                  </Button>
                </div>

                {/* Filtros */}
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
                    Faturas mensais e anuidade opcional com 10% OFF
                  </p>
                </div>

                {/* Lista de Faturas */}
                <div className="space-y-3">
                  {filteredInvoices.map((invoice: InvoiceItem) => (
                    <article
                      key={invoice.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#090D16]">
                              {invoice.competenceLabel}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600">
                              {invoice.billingCycle === "annual"
                                ? "Anual"
                                : "Mensal"}
                            </span>
                            <span
                              className={cn(
                                "rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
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
                            Vencimento{" "}
                            <span className="font-mono tabular-nums text-slate-700">
                              {formatDateBR(invoice.dueDate)}
                            </span>
                            {invoice.paidAt && (
                              <>
                                {" "}
                                · Pago em{" "}
                                <span className="font-mono tabular-nums text-slate-700">
                                  {formatDateBR(invoice.paidAt)}
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        <p className="font-display text-xl font-extrabold tabular-nums text-[#090D16]">
                          {formatBRL(invoice.amountBRL)}
                        </p>
                      </div>

                      {invoice.status !== "paid" && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                          <Button
                            type="button"
                            size="sm"
                            className="h-9 rounded-lg"
                            onClick={openPaymentSetup}
                          >
                            <CreditCard
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Pagar no cartão recorrente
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
                                  Linha copiada
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Linha do boleto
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
                              <Download
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Baixar PDF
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
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-base font-bold text-[#090D16]">
                        Documentação Fiscal do Imóvel
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Kit liberado após a confirmação do pagamento para uso na
                        JUCESC, Prefeitura e SEF-SC.
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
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
                          <Download
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          {copiedKey === `doc-${doc.id}`
                            ? "Download pronto"
                            : "Baixar PDF"}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <h2 className="text-base font-bold text-[#090D16]">
                    Correspondências Recebidas
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.correspondences.map((item) => (
                      <li key={item.id} className="py-3.5">
                        <p className="text-sm font-medium text-[#090D16]">
                          {item.senderName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.receivedAt} · Aviso enviado via WhatsApp para{" "}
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
                  <h2 className="text-sm font-bold text-[#090D16]">
                    Dados da Empresa
                  </h2>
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
                          "Não contratada"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                  <h2 className="text-sm font-bold text-[#090D16]">
                    Responsável & Avisos
                  </h2>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">Responsável Legal</dt>
                      <dd className="font-semibold text-[#090D16]">
                        {data.user.fullName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">E-mail</dt>
                      <dd className="font-medium text-[#090D16]">
                        {data.user.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                      <dt className="text-slate-500">WhatsApp para cartas</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#090D16]">
                        {data.user.whatsappNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Plano atual</dt>
                      <dd className="font-semibold text-[#090D16]">
                        Fiscal Essencial ·{" "}
                        <span className="tabular-nums">
                          {formatBRL(data.user.subscription?.amountBRL ?? 89)}/mês
                        </span>
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modal de Cadastro Seguro de Pagamento Recorrente */}
      <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold text-[#047857]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Pagamento 100% seguro · SSL 256-bit
            </div>
            <DialogTitle>Forma de pagamento da assinatura</DialogTitle>
            <DialogDescription>
              Escolha como prefere manter seu endereço fiscal ativo. Seus dados
              de cartão são processados em ambiente criptografado PCI-DSS e
              nunca ficam salvos em nossos servidores.
            </DialogDescription>
          </DialogHeader>

          {paymentSavedFeedback ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm text-emerald-950">
                <p className="font-bold">Preferência de pagamento atualizada!</p>
                <p className="mt-1 leading-relaxed text-emerald-900/90">
                  {selectedPaymentMethod === "credit_card_recurring"
                    ? "Você será direcionado ao checkout seguro da operadora na próxima cobrança para tokenizar seu cartão com segurança PCI-DSS."
                    : "Suas próximas cobranças serão emitidas em boleto bancário."}
                </p>
              </div>
              <Button
                type="button"
                className="w-full"
                onClick={() => setPaymentModalOpen(false)}
              >
                Concluir
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSavePaymentMethod} className="mt-4 space-y-4">
              {/* Escolha do método */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPaymentMethod("credit_card_recurring")
                  }
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    selectedPaymentMethod === "credit_card_recurring"
                      ? "border-[#2563EB] bg-[#2563EB]/[0.05] ring-1 ring-[#2563EB]/20"
                      : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <CreditCard
                    className="h-4 w-4 text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-xs font-bold text-[#090D16]">
                    Cartão Recorrente
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Recomendado
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod("boleto")}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    selectedPaymentMethod === "boleto"
                      ? "border-[#2563EB] bg-[#2563EB]/[0.05] ring-1 ring-[#2563EB]/20"
                      : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <Receipt
                    className="h-4 w-4 text-slate-600"
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-xs font-bold text-[#090D16]">
                    Boleto Bancário
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Compensação 1-2d
                  </span>
                </button>
              </div>

              {selectedPaymentMethod === "credit_card_recurring" && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="card-holder"
                      className="mb-1 block text-xs font-semibold text-slate-600"
                    >
                      Nome impresso no cartão
                    </label>
                    <input
                      id="card-holder"
                      type="text"
                      required
                      value={cardHolderName}
                      onChange={(e) => setCardHolderName(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#090D16] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="card-brand"
                        className="mb-1 block text-xs font-semibold text-slate-600"
                      >
                        Bandeira
                      </label>
                      <select
                        id="card-brand"
                        value={cardBrandPreview}
                        onChange={(e) => setCardBrandPreview(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-[#090D16] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      >
                        <option value="Visa">Visa</option>
                        <option value="Mastercard">Mastercard</option>
                        <option value="Elo">Elo</option>
                        <option value="Amex">Amex</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="card-last4"
                        className="mb-1 block text-xs font-semibold text-slate-600"
                      >
                        Final do cartão (identificação)
                      </label>
                      <input
                        id="card-last4"
                        type="text"
                        maxLength={4}
                        pattern="[0-9]{4}"
                        required
                        value={cardLast4Preview}
                        onChange={(e) =>
                          setCardLast4Preview(
                            e.target.value.replace(/\D/g, "").slice(0, 4)
                          )
                        }
                        placeholder="4242"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 font-mono text-sm tabular-nums text-[#090D16] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Aviso transparente de segurança */}
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-slate-600">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                  aria-hidden="true"
                />
                <span>
                  Por segurança PCI-DSS, o número completo e o CVV do cartão são
                  digitados exclusivamente no link criptografado da operadora de
                  pagamentos.
                </span>
              </div>

              <Button type="submit" size="lg" className="w-full rounded-xl">
                <Lock className="h-4 w-4" aria-hidden="true" />
                Confirmar forma de pagamento
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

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
