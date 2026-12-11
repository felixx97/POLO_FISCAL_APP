/**
 * @file src/app/api/conta-azul/callback/route.ts
 * @description Callback oficial OAuth 2.0 da Conta Azul (`GET /api/conta-azul/callback`).
 *
 * Valida o `state` anti-CSRF, troca o `code` pelos tokens na API v2 da Conta Azul
 * e grava `access_token` + `refresh_token` criptografados na tabela `conta_azul_tokens`.
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  exchangeCodeForTokens,
  saveContaAzulTokens,
} from "@/lib/conta-azul-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error");

  if (errorParam) {
    return NextResponse.json(
      {
        ok: false,
        error: errorParam,
        message: "Autorização cancelada ou recusada na Conta Azul.",
      },
      { status: 400 }
    );
  }

  if (!code || !state) {
    return NextResponse.json(
      {
        ok: false,
        message: "Parâmetros `code` ou `state` ausentes no callback.",
      },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("ca_oauth_state")?.value;

  if (!savedState || savedState !== state) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Validação de segurança (state CSRF) falhou. Inicie novamente por /api/conta-azul/connect.",
      },
      { status: 403 }
    );
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    const { expiresAt } = await saveContaAzulTokens(tokens);

    const response = NextResponse.json({
      ok: true,
      connected: true,
      message:
        "Conta Azul Pro conectada com sucesso! Tokens criptografados e salvos no MySQL da PoloFiscal.",
      tokenExpiresAt: expiresAt.toISOString(),
    });

    response.cookies.delete("ca_oauth_state");
    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao finalizar OAuth 2.0.";

    return NextResponse.json(
      { ok: false, connected: false, message },
      { status: 500 }
    );
  }
}
