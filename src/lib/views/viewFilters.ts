import { Client, mockClients, RiskClass, getDrivers } from '@/lib/mock-data';
import { ViewFilters } from './mockViews';

export function applyViewFilters(clients: Client[], filters: ViewFilters): Client[] {
  let result = [...clients];

  // Risk classes
  if (filters.riskClasses.length > 0) {
    result = result.filter(c => filters.riskClasses.includes(c.riskClass));
  }

  // Plans
  if (filters.plans.length > 0) {
    result = result.filter(c => filters.plans.includes(c.plan));
  }

  // Customer segments
  if (filters.customerSegments.length > 0) {
    result = result.filter(c => filters.customerSegments.includes(c.segment));
  }

  // CSM
  if (filters.csmIds.length > 0) {
    result = result.filter(c => filters.csmIds.includes(c.csm.name));
  }

  // MRR range
  if (filters.mrrRange) {
    if (filters.mrrRange.min !== undefined) {
      result = result.filter(c => c.mrr >= filters.mrrRange!.min!);
    }
    if (filters.mrrRange.max !== undefined) {
      result = result.filter(c => c.mrr <= filters.mrrRange!.max!);
    }
  }

  return result;
}

export interface DashboardMetrics {
  clientsAtRisk: { total: number; critico: number; alto: number; medio: number; baixo: number };
  mrrAtRisk: number;
  clientsHighRisk: number;
  newCritical7d: number;
}

export function computeMetrics(clients: Client[]): DashboardMetrics {
  const riskCounts = { critico: 0, alto: 0, medio: 0, baixo: 0 };
  clients.forEach(c => {
    if (c.riskClass === 'Crítico') riskCounts.critico++;
    else if (c.riskClass === 'Alto') riskCounts.alto++;
    else if (c.riskClass === 'Médio') riskCounts.medio++;
    else riskCounts.baixo++;
  });

  const atRisk = clients.filter(c => c.riskClass !== 'Baixo');
  const mrrAtRisk = atRisk.reduce((sum, c) => sum + c.mrr, 0);
  const highRisk = riskCounts.critico + riskCounts.alto;
  // Simulate "new critical 7d" proportionally
  const newCritical7d = Math.max(0, Math.min(riskCounts.critico, Math.ceil(riskCounts.critico * 0.6)));

  return {
    clientsAtRisk: {
      total: atRisk.length,
      critico: riskCounts.critico,
      alto: riskCounts.alto,
      medio: riskCounts.medio,
      baixo: 0,
    },
    mrrAtRisk,
    clientsHighRisk: highRisk,
    newCritical7d,
  };
}

export function computeRiskTrend(clients: Client[]) {
  // Generate deterministic trend data based on filtered clients
  const months = ['Dez', 'Jan', 'Fev'];
  const riskCounts = { Crítico: 0, Alto: 0, Médio: 0, Baixo: 0 };
  clients.forEach(c => { riskCounts[c.riskClass]++; });

  return months.map((month, i) => ({
    month,
    Crítico: Math.max(0, riskCounts['Crítico'] + (i - 1)),
    Alto: Math.max(0, riskCounts['Alto'] + (i === 1 ? -1 : 1)),
    Médio: Math.max(0, riskCounts['Médio'] + (i === 0 ? 1 : 0)),
    Baixo: Math.max(0, riskCounts['Baixo'] + (i === 2 ? -1 : 1)),
  }));
}

export function filtersAreEqual(a: ViewFilters, b: ViewFilters): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getFilteredClients(filters: ViewFilters): Client[] {
  return applyViewFilters(mockClients, filters);
}

export function countActiveFilters(filters: ViewFilters): number {
  let count = 0;
  if (filters.periodPreset !== '90d') count++;
  if (filters.segmentIds.length > 0) count++;
  if (filters.riskClasses.length > 0) count++;
  if (filters.plans.length > 0) count++;
  if (filters.customerSegments.length > 0) count++;
  if (filters.mrrRange?.min !== undefined || filters.mrrRange?.max !== undefined) count++;
  if (filters.csmIds.length > 0) count++;
  return count;
}
