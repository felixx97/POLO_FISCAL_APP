/**
 * @file src/lib/db.ts
 * @description Configuração e validação de conexão para o banco MySQL da Hostinger.
 *
 * IMPORTANTE SOBRE HOSTINGER MYSQL + NEXT.JS:
 * ----------------------------------------------------------------------------
 * 1. Em hospedagem compartilhada da Hostinger, o acesso externo ao MySQL exige
 *    liberar o IP remoto em "MySQL Remoto" no hPanel (ou hospedar o app Node
 *    na própria VPS/Cloud da Hostinger usando `127.0.0.1`).
 * 2. Para conectar a partir do Next.js (Server Components / Route Handlers),
 *    instale `mysql2` (`npm install mysql2`) ou Prisma/Drizzle apontando para
 *    a `DATABASE_URL` abaixo.
 * 3. Este módulo concentra a leitura segura das variáveis de ambiente no
 *    servidor, impedindo que credenciais vazem para o bundle do navegador.
 */

export interface HostingerMySqlConfig {
  readonly host: string;
  readonly port: number;
  readonly user: string;
  readonly password: string;
  readonly database: string;
}

/**
 * Retorna a configuração do MySQL da Hostinger a partir do ambiente do servidor,
 * ou `null` quando o projeto ainda está rodando em modo demonstração local.
 */
export function getMySqlConfig(): HostingerMySqlConfig | null {
  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;

  if (!host || !user || !password || !database) {
    return null;
  }

  return {
    host,
    port: Number(process.env.DB_PORT ?? 3306),
    user,
    password,
    database,
  };
}

/**
 * Verifica se a aplicação já está configurada com o banco MySQL real.
 */
export function isDatabaseConfigured(): boolean {
  return getMySqlConfig() !== null;
}
