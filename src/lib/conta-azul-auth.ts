/**
 * @file src/lib/conta-azul-auth.ts
 * @description Gerenciador oficial do ciclo OAuth 2.0 da Conta Azul API v2:
 * - Troca o `code` por `access_token` + `refresh_token`
 * - Persiste os tokens criptografados (AES-256-GCM) na tabela `conta_azul_tokens`
 * - Renova automaticamente o `access_token` quando estiver próximo de expirar
 */

import type { RowDataPacket } from "mysql2/promise";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { getDbPool } from "@/lib/db";

export const CONTA_AZUL_AUTH_URL =
  process.env.CONTA_AZUL_AUTH_URL?.trim() ||
  "https://login.contaazul.com/#/oauth/authorize";

export const CONTA_AZUL_API_BASE_URL =
  process.env.CONTA_AZUL_API_BASE_URL?.replace(/\/$/, "") ||
  "https://api-v2.contaazul.com";

export const CONTA_AZUL_OAUTH_SCOPE =
  "openid profile aws.cognito.signin.user.admin";

export interface ContaAzulOAuthConfig {
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
}

interface TokenApiResponse {
  readonly access_token: string;
  readonly refresh_token: string;
  readonly expires_in?: number;
  readonly token_type?: string;
}

interface StoredTokenRow extends RowDataPacket {
  readonly company_label: string;
  readonly access_token_encrypted: string;
  readonly refresh_token_encrypted: string;
  readonly expires_at: Date | string;
  readonly updated_at: Date | string;
}

export function getContaAzulOAuthConfig(): ContaAzulOAuthConfig | null {
  const clientId = process.env.CONTA_AZUL_CLIENT_ID?.trim();
  const clientSecret = process.env.CONTA_AZUL_CLIENT_SECRET?.trim();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://polofiscal.com.br";
  const redirectUri =
    process.env.CONTA_AZUL_REDIRECT_URI?.trim() ||
    `${siteUrl}/api/conta-azul/callback`;

  if (!clientId || !clientSecret) {
    return null;
  }

  return { clientId, clientSecret, redirectUri };
}

function formatMySqlDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function buildBasicAuthHeader(config: ContaAzulOAuthConfig): string {
  const encoded = Buffer.from(
    `${config.clientId}:${config.clientSecret}`,
    "utf8"
  ).toString("base64");
  return `Basic ${encoded}`;
}

/**
 * Troca o `code` recebido no callback pelo par `access_token` / `refresh_token`.
 */
export async function exchangeCodeForTokens(
  code: string
): Promise<TokenApiResponse> {
  const config = getContaAzulOAuthConfig();
  if (!config) {
    throw new Error("Credenciais da Conta Azul não configuradas no servidor.");
  }

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
  });

  const response = await fetch(`${CONTA_AZUL_API_BASE_URL}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: buildBasicAuthHeader(config),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Falha ao obter token na Conta Azul (HTTP ${response.status}): ${errorText.slice(0, 200)}`
    );
  }

  return (await response.json()) as TokenApiResponse;
}

/**
 * Persiste os tokens criptografados na tabela `conta_azul_tokens` (linha única id=1).
 */
export async function saveContaAzulTokens(
  tokens: TokenApiResponse,
  companyLabel = "Conta Azul Pro — Parceiro PoloFiscal"
): Promise<{ expiresAt: Date }> {
  const pool = getDbPool();
  if (!pool) {
    throw new Error("Banco MySQL não configurado para salvar tokens.");
  }

  const expiresInSeconds = Number(tokens.expires_in ?? 3600);
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);

  const encryptedAccess = encryptSecret(tokens.access_token);
  const encryptedRefresh = encryptSecret(tokens.refresh_token);

  await pool.execute(
    `INSERT INTO conta_azul_tokens
      (id, company_label, access_token_encrypted, refresh_token_encrypted, expires_at)
     VALUES (1, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       company_label = VALUES(company_label),
       access_token_encrypted = VALUES(access_token_encrypted),
       refresh_token_encrypted = VALUES(refresh_token_encrypted),
       expires_at = VALUES(expires_at)`,
    [
      companyLabel,
      encryptedAccess,
      encryptedRefresh,
      formatMySqlDateTime(expiresAt),
    ]
  );

  return { expiresAt };
}

/**
 * Retorna um `access_token` válido para chamar a API v2 da Conta Azul,
 * renovando automaticamente via `refresh_token` se faltar menos de 5 minutos.
 */
export async function getValidContaAzulAccessToken(): Promise<string | null> {
  const pool = getDbPool();
  const config = getContaAzulOAuthConfig();
  if (!pool || !config) return null;

  const [rows] = await pool.query<StoredTokenRow[]>(
    "SELECT company_label, access_token_encrypted, refresh_token_encrypted, expires_at, updated_at FROM conta_azul_tokens WHERE id = 1 LIMIT 1"
  );

  const row = rows[0];
  if (!row) return null;

  const expiresAtMs = new Date(row.expires_at).getTime();
  const fiveMinutesMs = 5 * 60 * 1000;

  if (expiresAtMs - Date.now() > fiveMinutesMs) {
    return decryptSecret(row.access_token_encrypted);
  }

  // Renova o token automaticamente usando o refresh_token armazenado
  const currentRefreshToken = decryptSecret(row.refresh_token_encrypted);
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: currentRefreshToken,
  });

  const response = await fetch(`${CONTA_AZUL_API_BASE_URL}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: buildBasicAuthHeader(config),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const refreshed = (await response.json()) as TokenApiResponse;
  await saveContaAzulTokens(refreshed, row.company_label);
  return refreshed.access_token;
}

/**
 * Consulta o status resumido da conexão OAuth 2.0 (sem expor tokens).
 */
export async function getContaAzulConnectionStatus() {
  const config = getContaAzulOAuthConfig();
  const hasEncryptionKey =
    (process.env.TOKEN_ENCRYPTION_KEY?.trim().length ?? 0) >= 16;
  const pool = getDbPool();

  if (!config || !hasEncryptionKey) {
    return {
      configured: false,
      connected: false,
      missing: [
        !process.env.CONTA_AZUL_CLIENT_ID ? "CONTA_AZUL_CLIENT_ID" : null,
        !process.env.CONTA_AZUL_CLIENT_SECRET
          ? "CONTA_AZUL_CLIENT_SECRET"
          : null,
        !hasEncryptionKey ? "TOKEN_ENCRYPTION_KEY" : null,
      ].filter(Boolean),
    };
  }

  if (!pool) {
    return {
      configured: true,
      connected: false,
      message: "Banco MySQL indisponível.",
    };
  }

  const [rows] = await pool.query<StoredTokenRow[]>(
    "SELECT company_label, expires_at, updated_at FROM conta_azul_tokens WHERE id = 1 LIMIT 1"
  );

  const row = rows[0];
  if (!row) {
    return {
      configured: true,
      connected: false,
      connectUrl: "/api/conta-azul/connect",
      redirectUri: config.redirectUri,
      message:
        "Credenciais configuradas! Acesse /api/conta-azul/connect logado na Conta Azul Pro do parceiro para autorizar.",
    };
  }

  return {
    configured: true,
    connected: true,
    companyLabel: row.company_label,
    expiresAt: row.expires_at,
    updatedAt: row.updated_at,
  };
}
