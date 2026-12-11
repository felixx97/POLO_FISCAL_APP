/**
 * @file src/lib/crypto.ts
 * @description Criptografia simétrica autenticada (AES-256-GCM) para proteger
 * os tokens OAuth 2.0 da Conta Azul (`access_token` e `refresh_token`) antes
 * de gravá-los na tabela `conta_azul_tokens` do MySQL.
 */

import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  const secret = process.env.TOKEN_ENCRYPTION_KEY?.trim();
  if (!secret || secret.length < 16) {
    throw new Error(
      "TOKEN_ENCRYPTION_KEY não configurada ou muito curta (use pelo menos 32 caracteres)."
    );
  }
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

/**
 * Criptografa um texto sensível retornando `iv:authTag:ciphertext` em base64url.
 */
export function encryptSecret(plainText: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

/**
 * Descriptografa um payload gerado por `encryptSecret()`.
 */
export function decryptSecret(payload: string): string {
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Formato de token criptografado inválido.");
  }

  const [ivB64, tagB64, cipherB64] = parts;
  if (!ivB64 || !tagB64 || !cipherB64) {
    throw new Error("Componentes do token criptografado incompletos.");
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, "base64url");
  const authTag = Buffer.from(tagB64, "base64url");
  const encrypted = Buffer.from(cipherB64, "base64url");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
