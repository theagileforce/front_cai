import { PeriodPreset } from '@/lib/views/mockViews';
import { RiskClass } from '@/lib/mock-data';

const MONTHLY_LABELS = ['Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar'];
const WEEKLY_LABELS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
const DEFAULT_RISK_WEIGHTS: Record<RiskClass, number> = {
  Crítico: 1.15,
  Alto: 0.95,
  Médio: 0.6,
  Baixo: 0.2,
};
const PERIOD_FACTORS: Record<PeriodPreset, number> = {
  '30d': 0.55,
  '90d': 1,
  '180d': 1.35,
  custom: 0.85,
};

export interface ChurnSeriesPoint {
  label: string;
  churnedCount: number;
  churnRatePct: number;
}

interface GetChurnSeriesInput {
  clientsInScope: Array<{ id: string; riskClass: RiskClass }>;
  activeRiskFilters: RiskClass[];
  periodPreset: PeriodPreset;
  granularity: 'monthly' | 'weekly';
}

export function getPeriodLabelShort(periodPreset: PeriodPreset) {
  switch (periodPreset) {
    case '30d':
      return 'últimos 30 dias';
    case '180d':
      return 'últimos 180 dias';
    case 'custom':
      return 'período personalizado';
    default:
      return 'últimos 90 dias';
  }
}

export function getChurnSeries({ clientsInScope, activeRiskFilters, periodPreset, granularity }: GetChurnSeriesInput): ChurnSeriesPoint[] {
  const labels = granularity === 'weekly' ? WEEKLY_LABELS : MONTHLY_LABELS;
  if (clientsInScope.length === 0) {
    return labels.map((label) => ({ label, churnedCount: 0, churnRatePct: 0 }));
  }

  const risksInScope = activeRiskFilters.length > 0 ? activeRiskFilters : (['Crítico', 'Alto', 'Médio', 'Baixo'] as RiskClass[]);
  const filteredClients = clientsInScope.filter((client) => risksInScope.includes(client.riskClass));
  if (filteredClients.length === 0) {
    return labels.map((label) => ({ label, churnedCount: 0, churnRatePct: 0 }));
  }

  const weightSum = filteredClients.reduce((sum, client) => sum + DEFAULT_RISK_WEIGHTS[client.riskClass], 0);
  const periodFactor = PERIOD_FACTORS[periodPreset];

  return labels.map((label, index) => {
    const intensity = 0.5 + ((index % 3) * 0.18) + (index / labels.length) * 0.22;
    const basePopulation = Math.max(filteredClients.length, Math.round(filteredClients.length * (1.08 + (labels.length - index) * 0.04)));
    const estimatedCount = Math.round((weightSum / Math.max(filteredClients.length, 1)) * periodFactor * intensity);
    const churnedCount = Math.max(0, Math.min(basePopulation, estimatedCount));
    const churnRatePct = basePopulation === 0 ? 0 : Number(((churnedCount / basePopulation) * 100).toFixed(1));

    return {
      label,
      churnedCount,
      churnRatePct,
    };
  });
}
