/**
 * @file src/lib/db.ts
 * @description Pool de conexões MySQL real (`mysql2/promise`) para o banco
 * da Hostinger (`u910951954_polofiscalSC`).
 *
 * - Suporta configuração via variáveis separadas (`DB_HOST`, `DB_PORT`, `DB_USER`,
 *   `DB_PASSWORD`, `DB_NAME`) ou string única (`DATABASE_URL`).
 * - Usa singleton em `globalThis` para evitar esgotamento de conexões durante
 *   hot-reload em desenvolvimento e reutilizar conexões em produção Node.js.
 * - Retorna `null` de forma segura caso as variáveis ainda não estejam definidas,
 *   permitindo build estático e pré-visualização local sem quebrar o app.
 */

import mysql, { type Pool } from "mysql2/promise";

export interface HostingerMySqlConfig {
  readonly host: string;
  readonly port: number;
  readonly user: string;
  readonly password: string;
  readonly database: string;
}

declare global {
  var __polofiscalMysqlPool: Pool | undefined;
}

export function getMySqlConfig(): HostingerMySqlConfig | null {
  const host = process.env.DB_HOST?.trim();
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME?.trim();

  if (host && user && password && database) {
    return {
      host,
      port: Number(process.env.DB_PORT ?? 3306),
      user,
      password,
      database,
    };
  }

  return null;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim()) || getMySqlConfig() !== null;
}

/**
 * Retorna o pool singleton do MySQL pronto para consultas parametrizadas.
 * Retorna `null` se o banco ainda não tiver variáveis configuradas no servidor.
 */
export function getDbPool(): Pool | null {
  if (globalThis.__polofiscalMysqlPool) {
    return globalThis.__polofiscalMysqlPool;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    const pool = mysql.createPool({
      uri: databaseUrl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
    });
    globalThis.__polofiscalMysqlPool = pool;
    return pool;
  }

  const config = getMySqlConfig();
  if (!config) {
    return null;
  }

  const pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
  });

  globalThis.__polofiscalMysqlPool = pool;
  return pool;
}
