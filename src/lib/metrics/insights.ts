import { Driver, RiskClass } from '@/lib/mock-data';
import { PeriodPreset } from '@/lib/views/mockViews';
import { StatusSummaryMetric } from '@/lib/metrics/overviewMetrics';

export interface AgentInsight {
  id: string;
  tone: 'Info' | 'Atenção' | 'Oportunidade';
  title: string;
  description: string;
  cta?: {
    label: string;
    href: string;
  };
}

interface GenerateAgentInsightsInput {
  periodPreset: PeriodPreset;
  activeRiskFilters: RiskClass[];
  statusSummary: StatusSummaryMetric[];
  topDriver?: Driver;
  newCritical7d: number;
  rotationIndex: number;
}

function getPeriodLabel(periodPreset: PeriodPreset) {
  switch (periodPreset) {
    case '30d':
      return 'nos últimos 30 dias';
    case '180d':
      return 'nos últimos 180 dias';
    case 'custom':
      return 'no período personalizado';
    default:
      return 'nos últimos 90 dias';
  }
}

export function generateAgentInsights({
  periodPreset,
  activeRiskFilters,
  statusSummary,
  topDriver,
  newCritical7d,
  rotationIndex,
}: GenerateAgentInsightsInput): AgentInsight[] {
  const periodLabel = getPeriodLabel(periodPreset);
  const riskContext = activeRiskFilters.length === 0 ? 'na base completa' : `no filtro ${activeRiskFilters.join(', ')}`;
  const critical = statusSummary.find((item) => item.status === 'Crítico')?.clientsCount ?? 0;
  const high = statusSummary.find((item) => item.status === 'Alto')?.clientsCount ?? 0;
  const medium = statusSummary.find((item) => item.status === 'Médio')?.clientsCount ?? 0;
  const dominantBucket = critical + high >= medium ? 'Crítico + Alto' : 'Médio';

  const variants: AgentInsight[][] = [
    [
      {
        id: 'trend',
        tone: 'Atenção',
        title: 'Churn pressionado no recorte',
        description: `${newCritical7d} novos críticos surgiram ${periodLabel}; vale revisar a carteira ${riskContext}.`,
        cta: { label: 'Ver clientes críticos', href: '/clientes' },
      },
      {
        id: 'mrr',
        tone: 'Info',
        title: 'MRR em risco concentrado',
        description: `${dominantBucket} concentra a maior parte da exposição financeira ${periodLabel}.`,
        cta: { label: 'Abrir relatório', href: '/relatorios' },
      },
    ],
    [
      {
        id: 'filter',
        tone: 'Info',
        title: activeRiskFilters.length === 1 ? `Foco em ${activeRiskFilters[0]}` : 'Recorte monitorado',
        description: `Os insights abaixo consideram o período atual e os clientes visíveis ${riskContext}.`,
      },
      {
        id: 'critical',
        tone: 'Atenção',
        title: 'Pressão em clientes críticos',
        description: `${critical} clientes críticos seguem pedindo ação rápida ${periodLabel}.`,
        cta: { label: 'Ver clientes críticos', href: '/clientes' },
      },
    ],
  ];

  return variants[rotationIndex % variants.length];
}
