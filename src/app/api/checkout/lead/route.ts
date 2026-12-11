/**
 * @file src/app/api/checkout/lead/route.ts
 * @description Endpoint (`POST /api/checkout/lead`) que recebe a intenção de
 * contratação da Landing Page, valida os campos no servidor e persiste o
 * pré-cadastro (`users`, `companies` e `subscriptions`) no MySQL da Hostinger.
 *
 * Segurança:
 * - O valor cobrado (`amount_cents`) é calculado EXCLUSIVAMENTE no servidor a
 *   partir do catálogo oficial (`FISCAL_PLANS`), nunca confiado do navegador.
 * - Todas as queries utilizam placeholders parametrizados (`?`) contra SQL Injection.
 */

import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { FISCAL_PLANS } from "@/data/plans";
import { getDbPool } from "@/lib/db";
import type { BillingCycle, BusinessProfileId, PlanId } from "@/types/plan";
import type { CompanyLegalNature } from "@/types/user";

export const dynamic = "force-dynamic";

const ALLOWED_PLANS: readonly PlanId[] = ["essencial", "inscricao-estadual"];
const ALLOWED_CYCLES: readonly BillingCycle[] = ["monthly", "annual"];
const ALLOWED_PROFILES: readonly BusinessProfileId[] = ["servicos", "comercio"];
const ALLOWED_NATURES: readonly CompanyLegalNature[] = [
  "MEI",
  "SLU",
  "LTDA",
  "EI",
  "SA",
  "EM_CONSTITUICAO",
];

interface ExistingUserRow extends RowDataPacket {
  readonly id: string;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Corpo JSON inválido." },
      { status: 400 }
    );
  }

  const data = (body ?? {}) as Record<string, unknown>;
  const fullName = String(data.fullName ?? "").trim();
  const email = String(data.email ?? "").trim().toLowerCase();
  const whatsappNumber = String(data.whatsappNumber ?? "").trim();
  const selectedPlanId = String(data.selectedPlanId ?? "") as PlanId;
  const billingCycle = String(data.billingCycle ?? "monthly") as BillingCycle;
  const businessProfile = String(
    data.businessProfile ??
      (selectedPlanId === "inscricao-estadual" ? "comercio" : "servicos")
  ) as BusinessProfileId;
  const legalNature = String(
    data.legalNature ?? "SLU"
  ) as CompanyLegalNature;

  if (fullName.length < 3 || !email.includes("@") || whatsappNumber.length < 8) {
    return NextResponse.json(
      {
        ok: false,
        message: "Preencha nome completo, e-mail válido e WhatsApp.",
      },
      { status: 400 }
    );
  }

  if (
    !ALLOWED_PLANS.includes(selectedPlanId) ||
    !ALLOWED_CYCLES.includes(billingCycle) ||
    !ALLOWED_PROFILES.includes(businessProfile) ||
    !ALLOWED_NATURES.includes(legalNature)
  ) {
    return NextResponse.json(
      { ok: false, message: "Parâmetros do plano inválidos." },
      { status: 400 }
    );
  }

  const plan = FISCAL_PLANS.find((item) => item.id === selectedPlanId);
  if (!plan) {
    return NextResponse.json(
      { ok: false, message: "Plano não encontrado." },
      { status: 404 }
    );
  }

  const amountCents =
    billingCycle === "annual"
      ? Math.round(plan.annualTotalBRL * 100)
      : Math.round(plan.monthlyPriceBRL * 100);

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      mode: "demo",
      subscriptionId: `demo_${Date.now()}`,
      message:
        "Pré-cadastro validado em modo demonstração (banco MySQL ainda não configurado).",
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Reaproveita usuário existente pelo e-mail ou cria novo registro
    const [existingUsers] = await connection.query<ExistingUserRow[]>(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    const userId = existingUsers[0]?.id ?? crypto.randomUUID();

    if (existingUsers.length === 0) {
      await connection.execute(
        `INSERT INTO users (id, role, full_name, email, cpf, whatsapp_number)
         VALUES (?, 'client', ?, ?, 'PENDENTE', ?)`,
        [userId, fullName, email, whatsappNumber]
      );
    } else {
      await connection.execute(
        `UPDATE users SET full_name = ?, whatsapp_number = ? WHERE id = ?`,
        [fullName, whatsappNumber, userId]
      );
    }

    // 2. Cria registro inicial da empresa vinculada à solicitação
    const companyId = crypto.randomUUID();
    await connection.execute(
      `INSERT INTO companies (
        id, user_id, legal_name, legal_nature, business_profile,
        fiscal_address_formatted, verification_status
      ) VALUES (?, ?, ?, ?, ?, ?, 'awaiting_upload')`,
      [
        companyId,
        userId,
        `${fullName} (${legalNature})`,
        legalNature,
        businessProfile,
        "Rodovia José Carlos Daux (SC-401), 4190 – Bloco B · High Tech Business Center, Saco Grande, Florianópolis/SC · CEP 88032-005",
      ]
    );

    // 3. Registra assinatura em estado `pending_documents` pronta para cobrança na Conta Azul
    const subscriptionId = crypto.randomUUID();
    const todayIso = new Date().toISOString().slice(0, 10);

    await connection.execute(
      `INSERT INTO subscriptions (
        id, company_id, plan_id, billing_cycle, amount_cents, status, started_at, next_due_date
      ) VALUES (?, ?, ?, ?, ?, 'pending_documents', ?, ?)`,
      [
        subscriptionId,
        companyId,
        plan.id,
        billingCycle,
        amountCents,
        todayIso,
        todayIso,
      ]
    );

    await connection.commit();

    return NextResponse.json(
      {
        ok: true,
        persisted: true,
        mode: "mysql",
        subscriptionId,
        message: "Solicitação salva no banco MySQL da PoloFiscal.",
      },
      { status: 201 }
    );
  } catch {
    await connection.rollback();
    return NextResponse.json(
      {
        ok: false,
        message:
          "Erro ao salvar sua solicitação no servidor. Tente novamente em instantes.",
      },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}
