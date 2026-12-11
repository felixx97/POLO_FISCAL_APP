/**
 * @file src/data/plans.ts
 * @description Fonte única de verdade para os dados comerciais da Landing Page
 * do Sede401 (perfis, planos mensais/anuais, comparativo, passos e FAQ).
 */

import type {
  BusinessProfileOption,
  CostLineItem,
  EconomySummary,
  FaqItem,
  FiscalPlan,
  OnboardingStep,
} from "@/types/plan";

export const BUSINESS_PROFILES: readonly BusinessProfileOption[] = [
  {
    id: "servicos",
    label: "Prestador de Serviços / TI / Consultoria",
    shortLabel: "Serviços · TI · Consultoria",
    shortDescription:
      "Emissão de NFS-e para desenvolvimento, consultoria, saúde, marketing ou agência.",
    recommendedPlanId: "essencial",
    recommendationReason:
      "Empresas de serviço não precisam de Inscrição Estadual. O Plano Fiscal Essencial atende 100% das exigências da JUCESC e da Prefeitura de Florianópolis.",
  },
  {
    id: "comercio",
    label: "Comércio / E-commerce (Precisa de Inscrição Estadual)",
    shortLabel: "Comércio · E-commerce (IE)",
    shortDescription:
      "Venda de mercadorias, loja virtual, marketplaces ou operações com ICMS (NF-e).",
    recommendedPlanId: "inscricao-estadual",
    recommendationReason:
      "Operações de comércio exigem Inscrição Estadual ativa na SEF-SC. Este plano já entrega a estrutura homologada para emissão de NF-e de produtos.",
  },
] as const;

export const FISCAL_PLANS: readonly FiscalPlan[] = [
  {
    id: "essencial",
    name: "Plano Fiscal Essencial",
    tagline:
      "Para prestadores de serviços, profissionais de TI, consultorias e negócios digitais.",
    monthlyPriceBRL: 89,
    annualTotalBRL: 959,
    annualMonthlyEquivalentBRL: 79.92,
    priceNote: "Sem fiador · Sem taxa de adesão",
    idealForProfiles: ["servicos"],
    includesStateRegistration: false,
    recommendedBadgeLabel: "Indicado para Serviços",
    ctaLabel: "Contratar Plano Essencial",
    features: [
      {
        id: "ess-cnpj",
        text: "Registro de CNPJ no Polo Tecnológico SC-401 (Florianópolis/SC)",
        highlight: true,
      },
      {
        id: "ess-docs",
        text: "Documentação completa para Junta Comercial (JUCESC) e Prefeitura",
      },
      {
        id: "ess-whatsapp",
        text: "Recebimento e aviso de correspondências via WhatsApp",
      },
      {
        id: "ess-fiador",
        text: "Contratação 100% digital, sem fiador e sem caução",
      },
      {
        id: "ess-iptu",
        text: "Contrato único assinado + IPTU, AVCB e Habite-se disponíveis no Painel do Cliente",
      },
    ],
  },
  {
    id: "inscricao-estadual",
    name: "Plano Fiscal + Inscrição Estadual",
    tagline:
      "Para e-commerces, importadoras e comércios que emitem NF-e de produtos (ICMS).",
    monthlyPriceBRL: 139,
    annualTotalBRL: 1499,
    annualMonthlyEquivalentBRL: 124.92,
    priceNote: "Homologado na SEF-SC · Sem fiador",
    idealForProfiles: ["comercio"],
    includesStateRegistration: true,
    recommendedBadgeLabel: "Indicado para Comércio",
    ctaLabel: "Contratar com Inscrição Estadual",
    features: [
      {
        id: "ie-all-essencial",
        text: "Tudo incluso no Plano Fiscal Essencial na SC-401",
      },
      {
        id: "ie-sef-sc",
        text: "Habilitação homologada na SEF-SC para emissão de NF-e de produtos (ICMS)",
        highlight: true,
      },
      {
        id: "ie-vistoria",
        text: "Endereço em conformidade para exigências e vistorias fiscais estaduais",
        highlight: true,
      },
      {
        id: "ie-whatsapp",
        text: "Gestão prioritária de notificações fiscais e cartas via WhatsApp",
      },
      {
        id: "ie-docs",
        text: "Contrato único assinado + IPTU, AVCB e Habite-se disponíveis no Painel do Cliente",
      },
    ],
  },
] as const;

export const COST_COMPARISON_ITEMS: readonly CostLineItem[] = [
  {
    id: "rent",
    label: "Aluguel de sala comercial na SC-401",
    note: "Sala corporativa padrão (~35 m²)",
    traditionalMonthlyBRL: 2650,
    sede401MonthlyBRL: 89,
  },
  {
    id: "condo",
    label: "Condomínio empresarial",
    note: "Portaria, segurança e áreas comuns",
    traditionalMonthlyBRL: 620,
    sede401MonthlyBRL: 0,
  },
  {
    id: "iptu",
    label: "IPTU + Taxa de coleta de resíduos",
    note: "Cota mensal proporcional",
    traditionalMonthlyBRL: 210,
    sede401MonthlyBRL: 0,
  },
  {
    id: "utilities",
    label: "Energia elétrica e internet corporativa",
    note: "Custos mínimos mensais",
    traditionalMonthlyBRL: 240,
    sede401MonthlyBRL: 0,
  },
] as const;

export const ECONOMY_SUMMARY: EconomySummary = (() => {
  const traditionalMonthlyTotalBRL = COST_COMPARISON_ITEMS.reduce(
    (acc, item) => acc + item.traditionalMonthlyBRL,
    0
  );
  const sede401MonthlyStartBRL = COST_COMPARISON_ITEMS.reduce(
    (acc, item) => acc + item.sede401MonthlyBRL,
    0
  );
  const monthlySavingsBRL = traditionalMonthlyTotalBRL - sede401MonthlyStartBRL;
  const annualSavingsBRL = monthlySavingsBRL * 12;
  const savingsPercentage = Math.round(
    (monthlySavingsBRL / traditionalMonthlyTotalBRL) * 100
  );

  return {
    traditionalMonthlyTotalBRL,
    sede401MonthlyStartBRL,
    monthlySavingsBRL,
    annualSavingsBRL,
    savingsPercentage,
  };
})();

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    stepNumber: "01",
    title: "Escolha o plano online",
    description:
      "Defina entre Fiscal Essencial ou Fiscal + Inscrição Estadual, em cobrança mensal ou anual no cartão de crédito recorrente ou boleto, sem fiador.",
    estimatedTime: "2 min",
  },
  {
    stepNumber: "02",
    title: "Envie seus documentos",
    description:
      "Informe os dados do sócio e da empresa (ou abertura de novo CNPJ) e conclua o pagamento para iniciarmos a emissão do contrato digital.",
    estimatedTime: "100% online",
  },
  {
    stepNumber: "03",
    title: "Receba o kit após o pagamento",
    description:
      "A liberação do contrato e de toda a documentação (IPTU, AVCB e Habite-se) ocorre somente após a confirmação do pagamento, pronta para protocolar na JUCESC e Prefeitura.",
    estimatedTime: "Após pagamento · até 24h",
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "fiscal-vs-comercial",
    question: "Qual é a diferença entre endereço fiscal e endereço comercial?",
    answer:
      "O endereço fiscal é o registro oficial do seu CNPJ junto à Receita Federal, JUCESC, Prefeitura de Florianópolis e SEF-SC — obrigatório para abrir empresa, emitir notas fiscais e receber notificações oficiais. O endereço comercial é o divulgado em site, propostas e cartões. Na PoloFiscal, você utiliza nosso endereço na Rodovia SC-401 (High Tech Business Center) como sede fiscal — e também pode exibi-lo como endereço comercial institucional — sem expor sua residência.",
  },
  {
    id: "prazo-liberacao",
    question: "Qual é o prazo de liberação para abrir ou alterar meu CNPJ?",
    answer:
      "O contrato digital e toda a documentação do imóvel (IPTU, AVCB e Habite-se) são liberados exclusivamente após a confirmação do pagamento e a conferência dos dados do responsável legal. Uma vez confirmado o pagamento, o kit completo fica disponível em até 24 horas úteis no seu Painel do Cliente.",
  },
  {
    id: "mei-ltda-tipos",
    question: "Posso usar para MEI, SLU, LTDA ou empresa em abertura?",
    answer:
      "Sim. O endereço na SC-401 é homologado para MEI, EI, SLU, LTDA e S.A., tanto para constituição de um novo CNPJ quanto para alteração contratual de empresas que desejam sair do endereço residencial ou transferir sua sede para Florianópolis.",
  },
  {
    id: "recebimento-cartas",
    question: "Como funciona o recebimento de cartas e correspondências?",
    answer:
      "Nossa recepção na SC-401 recebe cartas, avisos da Receita Federal, Prefeitura e bancos em horário comercial. Assim que chega uma correspondência para o seu CNPJ, você recebe um aviso no WhatsApp e também acompanha o histórico pelo Painel do Cliente. Não recebemos estoque de mercadorias.",
  },
  {
    id: "inscricao-estadual-sef",
    question: "Quando devo contratar o plano com Inscrição Estadual?",
    answer:
      "Sempre que o seu CNPJ possuir CNAE de comércio, revenda, importação ou e-commerce com emissão de NF-e de produtos (ICMS). Nesse cenário, a SEF-SC exige requisitos específicos contemplados no Plano Fiscal + Inscrição Estadual (R$ 139,00/mês). Para prestação de serviços (NFS-e), o Plano Essencial (R$ 89,00/mês) é suficiente.",
  },
] as const;
