/**
 * @file src/app/api/conta-azul/status/route.ts
 * @description Diagnóstico seguro (`GET /api/conta-azul/status`) para conferir
 * se as variáveis da Conta Azul estão configuradas e se a conta Pro já foi conectada.
 */

import { NextResponse } from "next/server";
import { getContaAzulConnectionStatus } from "@/lib/conta-azul-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = await getContaAzulConnectionStatus();
    return NextResponse.json(status);
  } catch {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message: "Erro ao verificar status da integração Conta Azul.",
      },
      { status: 500 }
    );
  }
}
