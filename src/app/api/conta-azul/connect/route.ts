/**
 * @file src/app/api/conta-azul/connect/route.ts
 * @description Inicia o fluxo OAuth 2.0 da Conta Azul (`GET /api/conta-azul/connect`).
 *
 * Envie este link para o parceiro (dono da Conta Azul Pro) clicar 1 única vez.
 * Ele será levado para a tela oficial da Conta Azul e, ao clicar em "Autorizar",
 * retornará automaticamente para `/api/conta-azul/callback`.
 */

import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  CONTA_AZUL_AUTH_URL,
  CONTA_AZUL_OAUTH_SCOPE,
  getContaAzulOAuthConfig,
} from "@/lib/conta-azul-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getContaAzulOAuthConfig();

  if (!config) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Configure CONTA_AZUL_CLIENT_ID, CONTA_AZUL_CLIENT_SECRET e TOKEN_ENCRYPTION_KEY nas Variáveis de Ambiente da Hostinger antes de conectar.",
      },
      { status: 503 }
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    state,
    scope: CONTA_AZUL_OAUTH_SCOPE,
  });

  const authorizeUrl = `${CONTA_AZUL_AUTH_URL}?${params.toString()}`;
  const response = NextResponse.redirect(authorizeUrl);

  response.cookies.set("ca_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutos
  });

  return response;
}
