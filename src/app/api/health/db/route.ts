/**
 * @file src/app/api/health/db/route.ts
 * @description Endpoint de diagnóstico (`GET /api/health/db`) para validar se
 * a aplicação Next.js na Hostinger está conectada ao banco MySQL e lendo as
 * tabelas importadas do `database/schema.sql`.
 *
 * Não expõe credenciais, senhas ou detalhes internos sensíveis.
 */

import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDbPool, isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

interface CountRow extends RowDataPacket {
  readonly total: number;
}

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        status: "unconfigured",
        connected: false,
        message:
          "Variáveis DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME ainda não configuradas no ambiente.",
      },
      { status: 503 }
    );
  }

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { status: "error", connected: false, message: "Pool MySQL indisponível." },
      { status: 500 }
    );
  }

  try {
    const [planRows] = await pool.query<CountRow[]>(
      "SELECT COUNT(*) AS total FROM plans"
    );
    const [userRows] = await pool.query<CountRow[]>(
      "SELECT COUNT(*) AS total FROM users"
    );

    return NextResponse.json({
      status: "ok",
      connected: true,
      plansCount: Number(planRows[0]?.total ?? 0),
      usersCount: Number(userRows[0]?.total ?? 0),
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "DB_CONNECTION_ERROR";

    return NextResponse.json(
      {
        status: "error",
        connected: false,
        errorCode: code,
        message:
          "Não foi possível conectar ao MySQL. Verifique DB_HOST, DB_USER, DB_PASSWORD e DB_NAME.",
      },
      { status: 500 }
    );
  }
}
