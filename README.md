# PoloFiscal — Endereço Fiscal na SC-401 (Florianópolis/SC)

Aplicação web **Mobile-First PWA** construída em **Next.js (App Router)**, **TypeScript estrito**, **Tailwind CSS v4** e **Shadcn/UI** para comercialização e gestão de **Endereços Fiscais** no Polo Tecnológico da Rodovia SC-401 (**High Tech Business Center — nº 4190, Bloco B, Saco Grande, Florianópolis/SC**).

---

## O que é esta aplicação?

O **PoloFiscal** conecta empreendedores (MEI, EI, SLU, LTDA, S.A. e e-commerces) a um endereço fiscal homologado na SC-401, permitindo abrir ou regularizar o CNPJ sem expor o endereço residencial e sem arcar com custos fixos de uma sala comercial tradicional.

A plataforma opera em duas frentes integradas:
1. **Vitrine de Conversão Pública (`/`)**: Landing Page otimizada para SEO local no Google, seletor interativo por perfil tributário (*Serviços/TI* vs. *Comércio/E-commerce com Inscrição Estadual*) e ciclo (*Mensal* vs. *Anual*), comparativo de economia, galeria real do espaço e FAQ.
2. **Painel do Cliente (`/painel`)**: Experiência estilo aplicativo nativo (PWA) para o cliente acompanhar faturas mensais ou anuais no **cartão de crédito recorrente** ou boleto (sincronizados com a **Conta Azul**), baixar contrato único assinado, IPTU, AVCB e Habite-se (liberados após confirmação do pagamento), copiar seu endereço fiscal homologado e visualizar avisos de correspondências recebidas.

---

## Arquitetura do Projeto

O projeto segue o padrão modular do **Next.js 15 App Router**, priorizando **React Server Components (RSC)** para manter o bundle leve e alta pontuação nos Core Web Vitals do Google.

```text
├── database/
│   └── schema.sql                       # DDL completo em MySQL 8.0 / MariaDB (Hostinger)
├── public/
│   ├── images/                          # Logo oficial, ícones PWA e fotos reais da SC-401
│   └── videos/                          # Vídeo da fachada em loop (Hero) e tour do espaço
├── src/
│   ├── app/
│   │   ├── (public)/page.tsx            # Landing Page pública + JSON-LD (Schema.org)
│   │   ├── (dashboard)/painel/page.tsx  # Painel do Cliente (noindex)
│   │   ├── layout.tsx                   # Fontes Google, metadados SEO e Splash Screen
│   │   ├── manifest.ts                  # Web App Manifest (PWA)
│   │   ├── robots.ts                    # Regras de indexação (/robots.txt)
│   │   ├── sitemap.ts                   # Mapa XML automático (/sitemap.xml)
│   │   ├── icon.png / apple-icon.png    # Favicon e ícone iOS da PoloFiscal
│   │   └── globals.css                  # Tokens de design e animações GPU leves
│   ├── components/
│   │   ├── landing/                     # Navbar, Hero, PlanSelector, EconomyComparison,
│   │   │                                # HowItWorks, SpaceShowcase, FAQ, Footer
│   │   ├── dashboard/                   # ClientPortalShell (Mobile bottom-nav + Desktop sidebar)
│   │   └── ui/                          # Primitivos Shadcn/UI, ScrollReveal e SplashScreen
│   ├── data/
│   │   ├── plans.ts                     # Fonte única de verdade de planos, custos e FAQ
│   │   └── mock-dashboard.ts            # Dados demonstrativos do Painel (substituível por MySQL)
│   ├── lib/
│   │   ├── db.ts                        # Leitura segura das credenciais MySQL (Hostinger)
│   │   └── utils.ts                     # Utilitário `cn()` e formatador `formatBRL()`
│   ├── services/
│   │   └── crm-sync.service.ts          # Padrão Adapter para API v2 da Conta Azul + Mock local
│   └── types/
│       ├── plan.ts                      # Interfaces de planos, ciclos, economia e assinatura
│       ├── user.ts                      # Interfaces de usuário, empresa/CNPJ e leads
│       └── billing.ts                   # Interfaces de faturas/boletos/PIX, docs e cartas
```

### Decisões de Engenharia Aplicadas
- **Route Groups (`(public)` e `(dashboard)`)**: separam a vitrine indexável pelo Google das rotas privadas do cliente sem poluir as URLs.
- **Padrão Adapter (`src/services/crm-sync.service.ts`)**: desacopla o domínio do PoloFiscal da API v2 da Conta Azul (`https://api-v2.contaazul.com`). Em desenvolvimento ou sem credenciais OAuth configuradas, a fábrica `createCrmSyncService()` utiliza automaticamente o `MockCrmSyncAdapter`.
- **SEO Técnico Completo**: `robots.txt`, `sitemap.xml`, URL canônica, OpenGraph/Twitter Card com foto real da fachada e dados estruturados **JSON-LD** (`LocalBusiness`, `Service` e `FAQPage`).
- **Performance Mobile-First**: animações de scroll com `IntersectionObserver` nativo (sem bibliotecas pesadas), vídeo do tour carregado sob demanda (`preload="metadata"`), imagens otimizadas com `next/image` e valores financeiros com `tabular-nums`.

---

## Fluxo de Funcionamento (Ponta a Ponta)

1. **Escolha e Contratação (`/`)**: O cliente seleciona seu perfil (*Serviços* → R$ 89/mês ou *Comércio/IE* → R$ 139/mês), escolhe cobrança **mensal ou anual** e preenche os dados iniciais.
2. **Sincronização Financeira (Conta Azul API v2)**:
   - O backend cadastra/atualiza o cliente no módulo **Pessoas** (`/v1/pessoas`).
   - Cria o **Contrato Recorrente / Venda** e gera a cobrança (**Cartão de Crédito Recorrente** ou **Boleto**).
   - Os dados da cobrança são espelhados na tabela `invoices` do **MySQL**.
3. **Acompanhamento no Painel (`/painel`)**: Após a confirmação do pagamento, o cliente acessa o contrato único, IPTU, AVCB e Habite-se no painel, acompanha faturas recorrentes e recebe avisos de correspondências.
4. **Operação Burocrática (Parceiro Operacional)**: Confirmado o pagamento, o operador envia o contrato na plataforma de assinatura digital e disponibiliza o kit de regularização (JUCESC / Prefeitura / SEF-SC).

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js `20+` ou `22+`
- npm `10+`

### Passo a passo

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Copiar exemplo de variáveis de ambiente
cp .env.example .env.local

# 3. Rodar em modo de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000` (Landing Page) e `http://localhost:3000/painel` (Painel do Cliente).

### Scripts Disponíveis
- `npm run dev` — servidor de desenvolvimento (Turbopack)
- `npm run build` — build otimizado de produção
- `npm run start` — executa o build de produção
- `npm run typecheck` — validação estrita TypeScript (`tsc --noEmit`)
- `npm run lint` — verificação ESLint / Next.js

---

## Banco de Dados MySQL (Hostinger) e Conta Azul

1. **Importar o banco na Hostinger**: acesse **hPanel → Bancos de Dados → phpMyAdmin** e importe o arquivo [`database/schema.sql`](./database/schema.sql). Ele cria as 8 tabelas (`users`, `companies`, `plans`, `subscriptions`, `invoices`, `documents`, `correspondences` e `conta_azul_tokens`).
2. **Variáveis de ambiente**: configure no painel da hospedagem conforme o modelo em [`.env.example`](./.env.example).
   - **Nunca** exponha `DB_PASSWORD`, `CONTA_AZUL_CLIENT_SECRET` ou `TOKEN_ENCRYPTION_KEY` com prefixo `NEXT_PUBLIC_`.
3. **Conexão OAuth 2.0 da Conta Azul**: após o site estar no ar em HTTPS, cadastre a `CONTA_AZUL_REDIRECT_URI` no portal `developers.contaazul.com` e realize a autorização única com a conta **Conta Azul Pro** do parceiro.
