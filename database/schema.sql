-- ============================================================================
-- PoloFiscal — Modelagem de Banco de Dados MySQL (Hostinger / MySQL 8.0 / MariaDB)
-- ============================================================================
-- Este script pode ser importado diretamente no phpMyAdmin da Hostinger.
-- Todas as tabelas usam engine InnoDB e charset utf8mb4_unicode_ci para
-- suportar integridade referencial (chaves estrangeiras) e acentuação PT-BR.
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. USUÁRIOS (Responsáveis legais dos clientes e administradores da PoloFiscal)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                CHAR(36)      NOT NULL,
  role              ENUM('client', 'admin') NOT NULL DEFAULT 'client',
  full_name         VARCHAR(150)  NOT NULL,
  email             VARCHAR(190)  NOT NULL,
  password_hash     VARCHAR(255)  NULL COMMENT 'Hash Argon2/Bcrypt ou NULL se login via Magic Link',
  cpf               VARCHAR(14)   NOT NULL,
  whatsapp_number   VARCHAR(25)   NOT NULL,
  created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_cpf (cpf)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. EMPRESAS (Dados fiscais do CNPJ vinculado ao endereço na SC-401)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
  id                       CHAR(36)     NOT NULL,
  user_id                  CHAR(36)     NOT NULL,
  legal_name               VARCHAR(200) NOT NULL,
  trade_name               VARCHAR(150) NULL,
  cnpj                     VARCHAR(18)  NULL COMMENT 'NULL enquanto a empresa ainda esta em abertura',
  legal_nature             ENUM('MEI', 'SLU', 'LTDA', 'EI', 'SA', 'EM_CONSTITUICAO') NOT NULL DEFAULT 'SLU',
  business_profile         ENUM('servicos', 'comercio') NOT NULL DEFAULT 'servicos',
  state_registration       VARCHAR(40)  NULL COMMENT 'Inscricao Estadual SEF-SC',
  municipal_registration   VARCHAR(40)  NULL COMMENT 'Inscricao Municipal Prefeitura Florianopolis',
  fiscal_address_formatted VARCHAR(255) NULL,
  verification_status      ENUM('awaiting_upload', 'under_review', 'approved', 'rejected') NOT NULL DEFAULT 'awaiting_upload',
  conta_azul_customer_id   VARCHAR(100) NULL COMMENT 'ID da Pessoa na API v2 da Conta Azul',
  created_at               TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at               TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_companies_user (user_id),
  UNIQUE KEY uq_companies_cnpj (cnpj),
  KEY idx_companies_conta_azul (conta_azul_customer_id),
  CONSTRAINT fk_companies_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. CATÁLOGO DE PLANOS (Mapeado para os Serviços cadastrados na Conta Azul)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plans (
  id                          VARCHAR(40)  NOT NULL COMMENT 'essencial | inscricao-estadual',
  name                        VARCHAR(120) NOT NULL,
  monthly_price_cents         INT UNSIGNED NOT NULL COMMENT 'Ex.: 8900 = R$ 89,00',
  annual_price_cents          INT UNSIGNED NOT NULL COMMENT 'Ex.: 95900 = R$ 959,00',
  includes_state_registration TINYINT(1)   NOT NULL DEFAULT 0,
  conta_azul_service_id       VARCHAR(100) NULL COMMENT 'ID do Servico no Conta Azul Pro',
  is_active                   TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO plans (id, name, monthly_price_cents, annual_price_cents, includes_state_registration)
VALUES
  ('essencial', 'Plano Fiscal Essencial', 8900, 95900, 0),
  ('inscricao-estadual', 'Plano Fiscal + Inscrição Estadual', 13900, 149900, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  monthly_price_cents = VALUES(monthly_price_cents),
  annual_price_cents = VALUES(annual_price_cents);

-- ----------------------------------------------------------------------------
-- 4. ASSINATURAS (Contratos Mensais ou Anuais vinculados à Conta Azul)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
  id                     CHAR(36)     NOT NULL,
  company_id             CHAR(36)     NOT NULL,
  plan_id                VARCHAR(40)  NOT NULL,
  billing_cycle          ENUM('monthly', 'annual') NOT NULL DEFAULT 'monthly',
  amount_cents           INT UNSIGNED NOT NULL,
  status                 ENUM('pending_documents', 'active', 'past_due', 'canceled') NOT NULL DEFAULT 'pending_documents',
  billing_day            TINYINT UNSIGNED NOT NULL DEFAULT 15,
  conta_azul_contract_id VARCHAR(100) NULL COMMENT 'ID do Contrato Recorrente na Conta Azul',
  started_at             DATE         NOT NULL,
  next_due_date          DATE         NULL,
  canceled_at            TIMESTAMP    NULL,
  created_at             TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at             TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_subscriptions_company (company_id),
  KEY idx_subscriptions_status (status),
  CONSTRAINT fk_subscriptions_company
    FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_subscriptions_plan
    FOREIGN KEY (plan_id) REFERENCES plans (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. FATURAS / CARTÃO RECORRENTE / BOLETOS (Espelho da API v2 da Conta Azul)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
  id                   CHAR(36)     NOT NULL,
  subscription_id      CHAR(36)     NOT NULL,
  company_id           CHAR(36)     NOT NULL,
  conta_azul_charge_id VARCHAR(100) NULL COMMENT 'ID da Cobranca/Parcela na Conta Azul',
  competence_label     VARCHAR(80)  NOT NULL COMMENT 'Ex.: Dezembro / 2026 ou Anuidade 2027',
  billing_cycle        ENUM('monthly', 'annual') NOT NULL DEFAULT 'monthly',
  payment_method       ENUM('credit_card_recurring', 'boleto') NOT NULL DEFAULT 'credit_card_recurring',
  amount_cents         INT UNSIGNED NOT NULL,
  due_date             DATE         NOT NULL,
  paid_at              DATETIME     NULL,
  status               ENUM('open', 'paid', 'overdue', 'canceled') NOT NULL DEFAULT 'open',
  card_summary         VARCHAR(60)  NULL COMMENT 'Resumo mascarado ex.: Visa **** 4242',
  payment_link_url     TEXT         NULL,
  boleto_url           TEXT         NULL,
  boleto_barcode       VARCHAR(120) NULL,
  last_synced_at       TIMESTAMP    NULL,
  created_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_invoices_conta_azul (conta_azul_charge_id),
  KEY idx_invoices_company_due (company_id, due_date),
  KEY idx_invoices_status (status),
  CONSTRAINT fk_invoices_subscription
    FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE CASCADE,
  CONSTRAINT fk_invoices_company
    FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. DOCUMENTOS (Contrato único, IPTU, AVCB, Habite-se, Viabilidade e KYC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
  id              CHAR(36)     NOT NULL,
  company_id      CHAR(36)     NOT NULL,
  title           VARCHAR(160) NOT NULL,
  category        ENUM('contract', 'iptu', 'avcb', 'habite_se', 'viability', 'kyc') NOT NULL,
  status          ENUM('available', 'pending_signature', 'under_review') NOT NULL DEFAULT 'under_review',
  storage_path    VARCHAR(500) NOT NULL COMMENT 'Caminho privado no storage (S3/R2/Supabase/Servidor)',
  file_size_bytes INT UNSIGNED NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_documents_company (company_id),
  CONSTRAINT fk_documents_company
    FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. CORRESPONDÊNCIAS RECEBIDAS NA SC-401
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS correspondences (
  id                CHAR(36)     NOT NULL,
  company_id        CHAR(36)     NOT NULL,
  sender_name       VARCHAR(200) NOT NULL,
  category          ENUM('fiscal', 'bank', 'general') NOT NULL DEFAULT 'general',
  status            ENUM('awaiting_pickup', 'scanned', 'delivered') NOT NULL DEFAULT 'awaiting_pickup',
  whatsapp_notified TINYINT(1)   NOT NULL DEFAULT 0,
  received_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes             TEXT         NULL,
  PRIMARY KEY (id),
  KEY idx_correspondences_company (company_id, received_at),
  CONSTRAINT fk_correspondences_company
    FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. TOKENS OAUTH 2.0 DA CONTA AZUL (Armazenamento seguro e rotativo)
-- ----------------------------------------------------------------------------
-- Como o access_token expira a cada ~1 hora e o refresh_token muda a cada
-- renovacao, os tokens precisam viver no banco de dados (criptografados com
-- AES-256-GCM usando TOKEN_ENCRYPTION_KEY no servidor).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS conta_azul_tokens (
  id                       TINYINT UNSIGNED NOT NULL DEFAULT 1,
  company_label            VARCHAR(120)     NOT NULL COMMENT 'Identificacao da conta Conta Azul Pro conectada',
  access_token_encrypted   TEXT             NOT NULL,
  refresh_token_encrypted  TEXT             NOT NULL,
  expires_at               DATETIME         NOT NULL,
  updated_at               TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
