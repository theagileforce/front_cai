export type RiskClass = 'Crítico' | 'Alto' | 'Médio' | 'Baixo';
export type HealthCriterionStatus = 'Bom' | 'Neutro' | 'Ruim';
export type HealthStatus = 'Saudável' | 'Atenção' | 'Risco';

export interface HealthScoreCriterion {
  criterion: string;
  status: HealthCriterionStatus;
  value: string;
  weight: number;
  impact: number;
  description: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: string;
  mrr: number;
  annualRevenue: number;
  mra: number;
  segment: 'SMB' | 'Mid-Market' | 'Enterprise';
  healthScore: number;
  risk30d: number;
  risk60d: number;
  risk90d: number;
  riskClass: RiskClass;
  csm: { name: string; avatar: string };
  lastUpdated: string;
  industry: string;
  location: string;
  contractStart: string;
  billingCycle: string;
  modules: string[];
  status: 'Ativo' | 'Inativo';
  ownerTeam: string;
  healthScoreCriteria: HealthScoreCriterion[];
}

export interface HealthScoreHistory {
  month: string;
  score: number;
  date: string;
}

export interface Driver {
  name: string;
  impact: number;
  direction: 'positive' | 'negative';
  interpretation: string;
  action: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  type: 'risk_change' | 'model_run' | 'action' | 'note';
  title: string;
  description: string;
}

export interface ModelRun {
  id: string;
  runDate: string;
  horizon: '30d' | '60d' | '90d';
  riskScore: number;
  riskClass: RiskClass;
  healthScore: number;
  modelVersion: string;
  runId: string;
}

const csmList = [
  { name: 'Ana Ferreira', avatar: 'AF' },
  { name: 'Carlos Mendes', avatar: 'CM' },
  { name: 'Beatriz Lima', avatar: 'BL' },
  { name: 'Diego Santos', avatar: 'DS' },
];

const monthSeries = [
  { month: 'Abr/25', date: '2025-04-01' },
  { month: 'Mai/25', date: '2025-05-01' },
  { month: 'Jun/25', date: '2025-06-01' },
  { month: 'Jul/25', date: '2025-07-01' },
  { month: 'Ago/25', date: '2025-08-01' },
  { month: 'Set/25', date: '2025-09-01' },
  { month: 'Out/25', date: '2025-10-01' },
  { month: 'Nov/25', date: '2025-11-01' },
  { month: 'Dez/25', date: '2025-12-01' },
  { month: 'Jan/26', date: '2026-01-01' },
  { month: 'Fev/26', date: '2026-02-01' },
  { month: 'Mar/26', date: '2026-03-01' },
] as const;

type ClientSeed = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: string;
  mrr: number;
  annualRevenueFactor: number;
  segment: Client['segment'];
  healthScore: number;
  r30: number;
  d60: number;
  d90: number;
  csm: (typeof csmList)[number];
  lastUpdated: string;
  industry: string;
  location: string;
  contractStart: string;
  billingCycle: string;
  modules: string[];
  status: Client['status'];
  ownerTeam: string;
};

export function getRiskClass(score: number): RiskClass {
  if (score >= 0.8) return 'Crítico';
  if (score >= 0.6) return 'Alto';
  if (score >= 0.35) return 'Médio';
  return 'Baixo';
}

export function getHealthStatus(score: number): HealthStatus {
  if (score >= 75) return 'Saudável';
  if (score >= 50) return 'Atenção';
  return 'Risco';
}

function createRiskSeries(r30: number, delta60: number, delta90: number) {
  const risk30d = Math.max(0.05, Math.min(0.85, r30));
  const risk60d = Math.min(1, +(risk30d + delta60).toFixed(2));
  const risk90d = Math.min(1, +(risk60d + delta90).toFixed(2));

  return {
    risk30d,
    risk60d,
    risk90d,
    riskClass: getRiskClass(risk90d),
  };
}

function buildHealthScoreHistory(clientId: string, targetScore: number): HealthScoreHistory[] {
  const numericId = Number(clientId);
  const offsets = [20, 18, 16, 13, 10, 8, 7, 5, 4, 2, 1, 0];

  return monthSeries.map((item, index) => {
    const wave = ((numericId + index) % 4) - 1.5;
    return {
      month: item.month,
      date: item.date,
      score: Math.max(10, Math.min(100, targetScore - offsets[index] + wave * 2)),
    };
  });
}

function buildLowHealthCriteria(client: Pick<Client, 'mrr'>): HealthScoreCriterion[] {
  return [
    { criterion: 'Engajamento (logins 30d)', status: 'Ruim', value: '6 logins / 30d', weight: 20, impact: -6, description: 'Uso abaixo do padrão esperado para a conta.' },
    { criterion: 'Uso de features chave', status: 'Ruim', value: '2 de 7 módulos ativos', weight: 15, impact: -4, description: 'Baixa adoção dos fluxos com maior valor percebido.' },
    { criterion: 'Tickets de suporte', status: 'Ruim', value: '9 abertos / 30d', weight: 15, impact: -4, description: 'Volume alto de chamados ainda sem resolução completa.' },
    { criterion: 'Tempo de resposta do suporte', status: 'Neutro', value: '18h média', weight: 10, impact: -2, description: 'Tempo aceitável, mas ainda distante do ideal.' },
    { criterion: 'Atraso de pagamento', status: 'Ruim', value: '12 dias', weight: 10, impact: -3, description: 'Atrasos recentes afetam o risco financeiro da conta.' },
    { criterion: 'NPS (30d)', status: 'Ruim', value: '22', weight: 10, impact: -3, description: 'Feedback recente com percepção negativa do relacionamento.' },
    { criterion: 'Renovação próxima', status: 'Neutro', value: '45 dias para renovar', weight: 10, impact: -1, description: 'Janela de renovação exige plano de recuperação imediato.' },
    { criterion: 'Tendência de receita', status: 'Ruim', value: `${formatCurrency(client.mrr)} MRR com contração`, weight: 10, impact: -5, description: 'Houve retração no valor contratado nos últimos ciclos.' },
  ];
}

function buildAttentionCriteria(client: Pick<Client, 'mrr'>): HealthScoreCriterion[] {
  return [
    { criterion: 'Engajamento (logins 30d)', status: 'Neutro', value: '18 logins / 30d', weight: 20, impact: +2, description: 'Uso consistente, mas ainda com espaço para crescimento.' },
    { criterion: 'Uso de features chave', status: 'Neutro', value: '4 de 7 módulos ativos', weight: 15, impact: +1, description: 'A conta utiliza parte relevante da proposta de valor.' },
    { criterion: 'Tickets de suporte', status: 'Neutro', value: '4 abertos / 30d', weight: 15, impact: -1, description: 'Volume controlado, porém com alguns temas recorrentes.' },
    { criterion: 'Tempo de resposta do suporte', status: 'Bom', value: '6h média', weight: 10, impact: +2, description: 'Operação responde com boa cadência aos tickets.' },
    { criterion: 'Atraso de pagamento', status: 'Bom', value: '0 dias', weight: 10, impact: +2, description: 'Conta adimplente no período mais recente.' },
    { criterion: 'NPS (30d)', status: 'Neutro', value: '48', weight: 10, impact: +1, description: 'Percepção estável, mas sem promotores fortes.' },
    { criterion: 'Renovação próxima', status: 'Neutro', value: '92 dias para renovar', weight: 10, impact: 0, description: 'Há tempo para amadurecer o plano de renovação.' },
    { criterion: 'Tendência de receita', status: 'Neutro', value: `${formatCurrency(client.mrr)} MRR estável`, weight: 10, impact: +1, description: 'Receita recorrente está estável, sem expansão recente.' },
  ];
}

function buildHealthyCriteria(client: Pick<Client, 'mrr'>): HealthScoreCriterion[] {
  return [
    { criterion: 'Engajamento (logins 30d)', status: 'Bom', value: '34 logins / 30d', weight: 20, impact: +6, description: 'Equipe ativa e recorrente no produto ao longo do mês.' },
    { criterion: 'Uso de features chave', status: 'Bom', value: '6 de 7 módulos ativos', weight: 15, impact: +4, description: 'Alta adoção das funcionalidades que sustentam retenção.' },
    { criterion: 'Tickets de suporte', status: 'Bom', value: '1 aberto / 30d', weight: 15, impact: +3, description: 'Poucos chamados e baixo atrito operacional.' },
    { criterion: 'Tempo de resposta do suporte', status: 'Bom', value: '2h média', weight: 10, impact: +2, description: 'Tempo de resposta reforça confiança no atendimento.' },
    { criterion: 'Atraso de pagamento', status: 'Bom', value: '0 dias', weight: 10, impact: +2, description: 'Conta totalmente regularizada financeiramente.' },
    { criterion: 'NPS (30d)', status: 'Bom', value: '72', weight: 10, impact: +3, description: 'Conta demonstra satisfação consistente com a experiência.' },
    { criterion: 'Renovação próxima', status: 'Bom', value: '180 dias para renovar', weight: 10, impact: +1, description: 'Prazo confortável para expansão e renovação.' },
    { criterion: 'Tendência de receita', status: 'Bom', value: `${formatCurrency(client.mrr)} MRR em expansão`, weight: 10, impact: +4, description: 'Receita recorrente cresce com maior profundidade de uso.' },
  ];
}

function buildHealthScoreCriteria(client: Pick<Client, 'healthScore' | 'mrr'>): HealthScoreCriterion[] {
  if (client.healthScore < 50) return buildLowHealthCriteria(client);
  if (client.healthScore < 75) return buildAttentionCriteria(client);
  return buildHealthyCriteria(client);
}

const clientSeeds: ClientSeed[] = [
  { id: '1', name: 'TechNova Sistemas', email: 'contato@technova.com.br', avatar: 'TN', plan: 'Enterprise', mrr: 24800, annualRevenueFactor: 11.4, segment: 'Enterprise', healthScore: 32, r30: 0.74, d60: 0.09, d90: 0.11, csm: csmList[0], lastUpdated: '2026-03-04', industry: 'Tecnologia', location: 'São Paulo, SP', contractStart: '2023-03-15', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'API', 'SSO'], status: 'Ativo', ownerTeam: 'CS Enterprise' },
  { id: '2', name: 'Banco Meridian', email: 'contato@meridian.com.br', avatar: 'BM', plan: 'Enterprise', mrr: 68900, annualRevenueFactor: 12.6, segment: 'Enterprise', healthScore: 28, r30: 0.79, d60: 0.08, d90: 0.09, csm: csmList[1], lastUpdated: '2026-03-05', industry: 'Financeiro', location: 'Rio de Janeiro, RJ', contractStart: '2022-08-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'Compliance', 'API', 'SSO'], status: 'Ativo', ownerTeam: 'CS Enterprise' },
  { id: '3', name: 'Logística Expressa', email: 'ops@logexp.com.br', avatar: 'LE', plan: 'Growth', mrr: 12400, annualRevenueFactor: 11.7, segment: 'Mid-Market', healthScore: 45, r30: 0.58, d60: 0.09, d90: 0.08, csm: csmList[2], lastUpdated: '2026-03-02', industry: 'Logística', location: 'Curitiba, PR', contractStart: '2023-07-20', billingCycle: 'Mensal', modules: ['Core', 'Analytics'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '4', name: 'EduTech Brasil', email: 'contato@edutech.com.br', avatar: 'ET', plan: 'Growth', mrr: 8900, annualRevenueFactor: 11.1, segment: 'Mid-Market', healthScore: 51, r30: 0.47, d60: 0.07, d90: 0.08, csm: csmList[3], lastUpdated: '2026-02-28', industry: 'Educação', location: 'Belo Horizonte, MG', contractStart: '2023-11-01', billingCycle: 'Mensal', modules: ['Core', 'API'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '5', name: 'Saúde+ Clínicas', email: 'admin@saudemais.com.br', avatar: 'S+', plan: 'Starter', mrr: 3200, annualRevenueFactor: 10.9, segment: 'SMB', healthScore: 38, r30: 0.66, d60: 0.08, d90: 0.09, csm: csmList[0], lastUpdated: '2026-03-05', industry: 'Saúde', location: 'Salvador, BA', contractStart: '2024-01-10', billingCycle: 'Mensal', modules: ['Core'], status: 'Ativo', ownerTeam: 'CS SMB' },
  { id: '6', name: 'Varejo Connect', email: 'ti@varejoconnect.com.br', avatar: 'VC', plan: 'Growth', mrr: 15600, annualRevenueFactor: 12.2, segment: 'Mid-Market', healthScore: 62, r30: 0.34, d60: 0.08, d90: 0.09, csm: csmList[1], lastUpdated: '2026-03-01', industry: 'Varejo', location: 'Porto Alegre, RS', contractStart: '2023-05-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'API'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '7', name: 'AgriSmart', email: 'contato@agrismart.com.br', avatar: 'AS', plan: 'Enterprise', mrr: 34500, annualRevenueFactor: 12.8, segment: 'Enterprise', healthScore: 71, r30: 0.19, d60: 0.08, d90: 0.09, csm: csmList[2], lastUpdated: '2026-03-03', industry: 'Agronegócio', location: 'Goiânia, GO', contractStart: '2022-12-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'API', 'IoT'], status: 'Ativo', ownerTeam: 'CS Enterprise' },
  { id: '8', name: 'FinControl', email: 'suporte@fincontrol.com.br', avatar: 'FC', plan: 'Starter', mrr: 2800, annualRevenueFactor: 12.4, segment: 'SMB', healthScore: 85, r30: 0.08, d60: 0.04, d90: 0.05, csm: csmList[3], lastUpdated: '2026-02-26', industry: 'Financeiro', location: 'Florianópolis, SC', contractStart: '2024-03-01', billingCycle: 'Mensal', modules: ['Core'], status: 'Ativo', ownerTeam: 'CS SMB' },
  { id: '9', name: 'Construtora Horizonte', email: 'eng@horizonte.com.br', avatar: 'CH', plan: 'Growth', mrr: 11200, annualRevenueFactor: 12.1, segment: 'Mid-Market', healthScore: 78, r30: 0.14, d60: 0.06, d90: 0.07, csm: csmList[0], lastUpdated: '2026-03-02', industry: 'Construção', location: 'Brasília, DF', contractStart: '2023-09-15', billingCycle: 'Mensal', modules: ['Core', 'Analytics'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '10', name: 'MediaPulse', email: 'ops@mediapulse.com.br', avatar: 'MP', plan: 'Enterprise', mrr: 42000, annualRevenueFactor: 11.9, segment: 'Enterprise', healthScore: 55, r30: 0.49, d60: 0.09, d90: 0.07, csm: csmList[1], lastUpdated: '2026-03-05', industry: 'Mídia', location: 'São Paulo, SP', contractStart: '2022-06-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'API', 'CDN'], status: 'Ativo', ownerTeam: 'CS Enterprise' },
  { id: '11', name: 'PetCare Digital', email: 'admin@petcare.com.br', avatar: 'PC', plan: 'Starter', mrr: 1900, annualRevenueFactor: 12.5, segment: 'SMB', healthScore: 91, r30: 0.05, d60: 0.03, d90: 0.04, csm: csmList[2], lastUpdated: '2026-02-24', industry: 'Pet', location: 'Recife, PE', contractStart: '2024-05-01', billingCycle: 'Mensal', modules: ['Core'], status: 'Ativo', ownerTeam: 'CS SMB' },
  { id: '12', name: 'AutoFlex Seguros', email: 'ti@autoflex.com.br', avatar: 'AF', plan: 'Growth', mrr: 19800, annualRevenueFactor: 11.6, segment: 'Mid-Market', healthScore: 42, r30: 0.59, d60: 0.09, d90: 0.12, csm: csmList[3], lastUpdated: '2026-03-03', industry: 'Seguros', location: 'Campinas, SP', contractStart: '2023-02-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'Claims'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '13', name: 'FoodTech Delivery', email: 'dev@foodtech.com.br', avatar: 'FT', plan: 'Starter', mrr: 4500, annualRevenueFactor: 12.3, segment: 'SMB', healthScore: 67, r30: 0.28, d60: 0.08, d90: 0.08, csm: csmList[0], lastUpdated: '2026-02-27', industry: 'Alimentação', location: 'Fortaleza, CE', contractStart: '2024-02-15', billingCycle: 'Mensal', modules: ['Core', 'API'], status: 'Ativo', ownerTeam: 'CS SMB' },
  { id: '14', name: 'JurisTech Law', email: 'admin@juristech.com.br', avatar: 'JT', plan: 'Growth', mrr: 7600, annualRevenueFactor: 12.0, segment: 'Mid-Market', healthScore: 73, r30: 0.16, d60: 0.08, d90: 0.11, csm: csmList[1], lastUpdated: '2026-03-01', industry: 'Jurídico', location: 'São Paulo, SP', contractStart: '2023-10-01', billingCycle: 'Mensal', modules: ['Core', 'Compliance'], status: 'Ativo', ownerTeam: 'CS Mid-Market' },
  { id: '15', name: 'EnergiVerde', email: 'contato@energiverde.com.br', avatar: 'EV', plan: 'Enterprise', mrr: 52000, annualRevenueFactor: 12.9, segment: 'Enterprise', healthScore: 48, r30: 0.51, d60: 0.1, d90: 0.09, csm: csmList[2], lastUpdated: '2026-03-05', industry: 'Energia', location: 'Manaus, AM', contractStart: '2022-04-01', billingCycle: 'Anual', modules: ['Core', 'Analytics', 'IoT', 'API', 'Dashboard'], status: 'Ativo', ownerTeam: 'CS Enterprise' },
];

export const mockClients: Client[] = clientSeeds.map((seed) => {
  const risks = createRiskSeries(seed.r30, seed.d60, seed.d90);
  const annualRevenue = Math.round(seed.mrr * seed.annualRevenueFactor);
  const mra = seed.mrr * 12;

  return {
    ...seed,
    ...risks,
    annualRevenue,
    mra,
    healthScoreCriteria: buildHealthScoreCriteria({ healthScore: seed.healthScore, mrr: seed.mrr }),
  };
});

const healthScoreHistoryByClient = Object.fromEntries(
  mockClients.map((client) => [client.id, buildHealthScoreHistory(client.id, client.healthScore)]),
) as Record<string, HealthScoreHistory[]>;

export function getClientById(id: string): Client | undefined {
  return mockClients.find((client) => client.id === id);
}

export function getHealthScoreHistory(clientId: string, period: '6m' | '12m' = '6m'): HealthScoreHistory[] {
  const history = healthScoreHistoryByClient[clientId] ?? buildHealthScoreHistory(clientId, 60);
  return period === '6m' ? history.slice(-6) : history;
}

export function getDrivers(): Driver[] {
  return [
    { name: 'Queda no uso (30d)', impact: 0.28, direction: 'negative', interpretation: 'Uso caiu significativamente nos últimos 30 dias.', action: 'Agendar call de ativação com o CSM.' },
    { name: 'Tickets de suporte abertos', impact: 0.22, direction: 'negative', interpretation: 'Alta frequência de tickets indica insatisfação.', action: 'Priorizar resolução e escalar para gerência.' },
    { name: 'Atraso no pagamento', impact: 0.18, direction: 'negative', interpretation: 'Pagamento atrasado sinaliza risco financeiro.', action: 'Entrar em contato com o financeiro do cliente.' },
    { name: 'NPS recente', impact: 0.15, direction: 'negative', interpretation: 'NPS baixo indica percepção negativa.', action: 'Enviar pesquisa qualitativa e agendar feedback.' },
    { name: 'Tempo de contrato', impact: 0.08, direction: 'positive', interpretation: 'Contratos longos indicam estabilidade.', action: 'Oferecer upgrade ou renovação antecipada.' },
    { name: 'Engajamento com features', impact: 0.12, direction: 'negative', interpretation: 'Baixo engajamento com features chave.', action: 'Fazer treinamento focado nas funcionalidades críticas.' },
    { name: 'Expansão de licenças', impact: 0.06, direction: 'positive', interpretation: 'Cliente expandiu licenças recentemente.', action: 'Manter acompanhamento próximo.' },
    { name: 'Adoção de integrações', impact: 0.04, direction: 'positive', interpretation: 'Uso de integrações indica maturidade.', action: 'Sugerir novas integrações relevantes.' },
  ];
}

export function getTimelineEvents(clientId: string): TimelineEvent[] {
  const client = getClientById(clientId);
  if (!client) return [];

  return [
    {
      id: `${clientId}-1`,
      date: client.lastUpdated,
      type: 'risk_change',
      title: `Risco projetado para ${client.riskClass}`,
      description: `Horizonte de 90 dias atualizado para ${formatRiskPercent(client.risk90d)} após consolidação dos sinais de uso e suporte.`,
    },
    {
      id: `${clientId}-2`,
      date: '2026-03-03',
      type: 'model_run',
      title: 'Modelo executado v2.3',
      description: 'Reprocessamento concluído com dados mais recentes de produto, receita e atendimento.',
    },
    {
      id: `${clientId}-3`,
      date: '2026-03-01',
      type: 'action',
      title: 'Plano de recuperação priorizado',
      description: `CSM ${client.csm.name} definiu próximos passos focados em ativação e renovação.`,
    },
    {
      id: `${clientId}-4`,
      date: '2026-02-27',
      type: 'note',
      title: 'Atualização operacional registrada',
      description: 'Conta segue monitorada por queda de adoção em funcionalidades chave e pressão no suporte.',
    },
    {
      id: `${clientId}-5`,
      date: '2026-02-24',
      type: 'risk_change',
      title: 'Health Score recalculado',
      description: `Pontuação consolidada em ${client.healthScore}/100 com nova distribuição dos critérios de saúde.`,
    },
  ];
}

export function getModelRuns(clientId: string): ModelRun[] {
  const client = getClientById(clientId);
  if (!client) return [];

  const previousRisk90d = Math.max(0.05, +(client.risk90d - 0.09).toFixed(2));
  const previousRisk60d = Math.max(0.05, +(previousRisk90d - 0.06).toFixed(2));
  const previousRisk30d = Math.max(0.05, +(previousRisk60d - 0.05).toFixed(2));

  return [
    { id: `${clientId}-run-1`, runDate: client.lastUpdated, horizon: '30d', riskScore: client.risk30d, riskClass: getRiskClass(client.risk30d), healthScore: client.healthScore, modelVersion: 'v2.3', runId: `run_${clientId}a1` },
    { id: `${clientId}-run-2`, runDate: client.lastUpdated, horizon: '60d', riskScore: client.risk60d, riskClass: getRiskClass(client.risk60d), healthScore: client.healthScore, modelVersion: 'v2.3', runId: `run_${clientId}a2` },
    { id: `${clientId}-run-3`, runDate: client.lastUpdated, horizon: '90d', riskScore: client.risk90d, riskClass: getRiskClass(client.risk90d), healthScore: client.healthScore, modelVersion: 'v2.3', runId: `run_${clientId}a3` },
    { id: `${clientId}-run-4`, runDate: '2026-03-03', horizon: '30d', riskScore: previousRisk30d, riskClass: getRiskClass(previousRisk30d), healthScore: Math.min(100, client.healthScore + 8), modelVersion: 'v2.2', runId: `run_${clientId}b1` },
    { id: `${clientId}-run-5`, runDate: '2026-03-03', horizon: '60d', riskScore: previousRisk60d, riskClass: getRiskClass(previousRisk60d), healthScore: Math.min(100, client.healthScore + 8), modelVersion: 'v2.2', runId: `run_${clientId}b2` },
    { id: `${clientId}-run-6`, runDate: '2026-03-03', horizon: '90d', riskScore: previousRisk90d, riskClass: getRiskClass(previousRisk90d), healthScore: Math.min(100, client.healthScore + 8), modelVersion: 'v2.2', runId: `run_${clientId}b3` },
  ];
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
}

export function formatRiskPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function getRiskBadgeClass(riskClass: RiskClass): string {
  switch (riskClass) {
    case 'Crítico':
      return 'risk-badge-critico';
    case 'Alto':
      return 'risk-badge-alto';
    case 'Médio':
      return 'risk-badge-medio';
    case 'Baixo':
      return 'risk-badge-baixo';
  }
}

export const dashboardKpis = {
  clientsAtRisk: { total: 8, critico: 3, alto: 3, medio: 2, baixo: 0 },
  mrrAtRisk: 210200,
  avgHealthScore: 57,
  newCritical7d: 2,
  clientsHighRisk: 6,
  riskVariation90d: '+12%',
};

export const riskTrendData = [
  { month: 'Dez', Crítico: 2, Alto: 4, Médio: 3, Baixo: 6 },
  { month: 'Jan', Crítico: 3, Alto: 3, Médio: 2, Baixo: 7 },
  { month: 'Fev', Crítico: 3, Alto: 5, Médio: 2, Baixo: 5 },
];

export const healthScoreEvolution = [
  { month: 'Set', Crítico: 22, Alto: 35, Médio: 55, Baixo: 82 },
  { month: 'Out', Crítico: 25, Alto: 38, Médio: 58, Baixo: 80 },
  { month: 'Nov', Crítico: 20, Alto: 42, Médio: 54, Baixo: 83 },
  { month: 'Dez', Crítico: 28, Alto: 40, Médio: 60, Baixo: 78 },
  { month: 'Jan', Crítico: 30, Alto: 45, Médio: 56, Baixo: 81 },
  { month: 'Fev', Crítico: 26, Alto: 41, Médio: 62, Baixo: 85 },
];
