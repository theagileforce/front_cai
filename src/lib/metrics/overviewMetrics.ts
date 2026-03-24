import { Client, RiskClass } from '@/lib/mock-data';
import { ViewFilters } from '@/lib/views/mockViews';
import { applyViewFilters } from '@/lib/views/viewFilters';

export interface StatusSummaryMetric {
  status: RiskClass;
  clientsCount: number;
  mrrRaw: number;
  mrrAtRiskDisplay: number;
}

export interface OverviewKpis {
  clientsTitle: string;
  clientsValue: number;
  clientsDescription: string;
  mrrTitle: string;
  mrrValue: number;
  mrrDescription: string;
  newCritical7d: number;
  newCriticalDescription: string;
}

export interface MrrAtRiskSummary {
  value: number;
  description: string;
  note?: string;
}

const STATUS_ORDER: RiskClass[] = ['Crítico', 'Alto', 'Médio', 'Baixo'];
const DEFAULT_AT_RISK_CLASSES: RiskClass[] = ['Crítico', 'Alto', 'Médio'];

export function getOverviewClients(clients: Client[], filters: ViewFilters): Client[] {
  return applyViewFilters(clients, { ...filters, plans: [] });
}

export function computeStatusSummary(clients: Client[]): StatusSummaryMetric[] {
  return STATUS_ORDER.map((status) => {
    const clientsInStatus = clients.filter((client) => client.riskClass === status);
    const mrrRaw = clientsInStatus.reduce((sum, client) => sum + client.mrr, 0);

    return {
      status,
      clientsCount: clientsInStatus.length,
      mrrRaw,
      mrrAtRiskDisplay: status === 'Baixo' ? 0 : mrrRaw,
    };
  });
}

export function computeMrrAtRiskSummary(clients: Client[], activeRiskFilters: RiskClass[]): MrrAtRiskSummary {
  if (activeRiskFilters.length === 0) {
    const value = clients
      .filter((client) => DEFAULT_AT_RISK_CLASSES.includes(client.riskClass))
      .reduce((sum, client) => sum + client.mrr, 0);

    return {
      value,
      description: '≥ Médio • recorte atual',
    };
  }

  const onlyLowRiskSelected = activeRiskFilters.length === 1 && activeRiskFilters[0] === 'Baixo';
  const selectedAtRiskClasses: RiskClass[] = activeRiskFilters.filter((riskClass): riskClass is RiskClass => riskClass !== 'Baixo');
  const value = onlyLowRiskSelected
    ? 0
    : clients
        .filter((client) => selectedAtRiskClasses.includes(client.riskClass))
        .reduce((sum, client) => sum + client.mrr, 0);

  return {
    value,
    description: activeRiskFilters.length === 1
      ? `MRR no filtro: ${activeRiskFilters[0]}`
      : `${activeRiskFilters.length} faixas selecionadas`,
    note: onlyLowRiskSelected ? 'Baixo é considerado saudável; MRR em risco exibido como R$ 0.' : undefined,
  };
}

export function computeOverviewKpis(clients: Client[], focusStatus?: RiskClass | null): OverviewKpis {
  const isFocusMode = !!focusStatus;
  const atRiskClients = clients.filter((client) => client.riskClass !== 'Baixo');
  const clientsValue = isFocusMode ? clients.length : atRiskClients.length;
  const mrrValue = isFocusMode
    ? clients.reduce((sum, client) => sum + client.mrr, 0)
    : atRiskClients.reduce((sum, client) => sum + client.mrr, 0);
  const criticalClients = clients.filter((client) => client.riskClass === 'Crítico').length;
  const newCritical7d = Math.max(0, Math.min(criticalClients, Math.ceil(criticalClients * 0.6)));

  return {
    clientsTitle: isFocusMode ? 'Clientes no filtro' : 'Clientes sob risco',
    clientsValue,
    clientsDescription: isFocusMode ? `Filtro ativo: ${focusStatus}` : '≥ Médio • recorte atual',
    mrrTitle: isFocusMode ? 'MRR no filtro' : 'MRR sob risco',
    mrrValue,
    mrrDescription: isFocusMode ? `Clientes ${focusStatus}` : '≥ Médio • recorte atual',
    newCritical7d,
    newCriticalDescription: isFocusMode && focusStatus !== 'Crítico'
      ? 'Baseado em Crítico'
      : 'Últimos 7 dias',
  };
}

