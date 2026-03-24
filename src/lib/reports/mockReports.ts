import { mockClients, Client, RiskClass, formatCurrency, getDrivers } from '@/lib/mock-data';
import { getSegments } from '@/lib/segments/mockSegments';

export type ReportType =
  | 'executive_churn'
  | 'clients_at_risk'
  | 'segment_report'
  | 'risk_drivers';

export type ReportScope = 'base' | 'segment' | 'client';
export type ReportFormat = 'pdf' | 'csv' | 'link';
export type ReportStatus = 'processing' | 'ready' | 'failed';

export const reportTypeLabels: Record<ReportType, string> = {
  executive_churn: 'Relatório executivo de churn',
  clients_at_risk: 'Relatório de clientes em risco',
  segment_report: 'Relatório de segmento',
  risk_drivers: 'Relatório de drivers de risco (SHAP)',
};

export const reportScopeLabels: Record<ReportScope, string> = {
  base: 'Base inteira',
  segment: 'Segmento',
  client: 'Cliente',
};

export const reportFormatLabels: Record<ReportFormat, string> = {
  pdf: 'PDF',
  csv: 'CSV',
  link: 'Link compartilhável',
};

export const reportStatusLabels: Record<ReportStatus, string> = {
  processing: 'Processando',
  ready: 'Pronto',
  failed: 'Falhou',
};

export const allSections = [
  'Resumo executivo',
  'Distribuição de risco (Crítico/Alto/Médio/Baixo)',
  'MRR em risco',
  'Top clientes críticos',
  'Drivers de risco (SHAP) — agregados',
  'Recomendações sugeridas',
] as const;

export type ReportSection = (typeof allSections)[number];

export interface ReportPeriod {
  preset: 'last_90d' | 'last_30d' | 'custom';
  startDate?: string;
  endDate?: string;
}

export interface ReportSummary {
  clientsCount: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  mrrAtRisk: number;
  totalMrr: number;
  riskDistribution: { name: string; value: number; fill: string }[];
  topDrivers: { name: string; impact: number }[];
  topClients: { id: string; name: string; mrr: number; riskClass: RiskClass; risk90d: number }[];
}

export interface Report {
  id: string;
  name: string;
  type: ReportType;
  scopeType: ReportScope;
  scopeId?: string;
  scopeName?: string;
  period: ReportPeriod;
  sections: ReportSection[];
  format: ReportFormat;
  createdAt: string;
  createdBy: string;
  status: ReportStatus;
  summary: ReportSummary;
}

function computeSummary(clients: Client[]): ReportSummary {
  const riskCounts: Record<RiskClass, number> = { Crítico: 0, Alto: 0, Médio: 0, Baixo: 0 };
  clients.forEach(c => riskCounts[c.riskClass]++);

  const atRiskClients = clients.filter(c => c.riskClass === 'Crítico' || c.riskClass === 'Alto');
  const mrrAtRisk = atRiskClients.reduce((s, c) => s + c.mrr, 0);
  const totalMrr = clients.reduce((s, c) => s + c.mrr, 0);

  const drivers = getDrivers().sort((a, b) => b.impact - a.impact).slice(0, 5);

  const topClients = [...clients]
    .sort((a, b) => b.risk90d - a.risk90d)
    .slice(0, 5)
    .map(c => ({ id: c.id, name: c.name, mrr: c.mrr, riskClass: c.riskClass, risk90d: c.risk90d }));

  return {
    clientsCount: clients.length,
    criticalCount: riskCounts['Crítico'],
    highCount: riskCounts['Alto'],
    mediumCount: riskCounts['Médio'],
    lowCount: riskCounts['Baixo'],
    mrrAtRisk,
    totalMrr,
    riskDistribution: [
      { name: 'Crítico', value: riskCounts['Crítico'], fill: 'hsl(0, 84%, 50%)' },
      { name: 'Alto', value: riskCounts['Alto'], fill: 'hsl(25, 95%, 50%)' },
      { name: 'Médio', value: riskCounts['Médio'], fill: 'hsl(45, 93%, 47%)' },
      { name: 'Baixo', value: riskCounts['Baixo'], fill: 'hsl(142, 71%, 40%)' },
    ],
    topDrivers: drivers.map(d => ({ name: d.name, impact: d.impact })),
    topClients,
  };
}

export function buildReportSummary(scopeType: ReportScope, scopeId?: string): ReportSummary {
  let clients = [...mockClients];
  if (scopeType === 'client' && scopeId) {
    clients = clients.filter(c => c.id === scopeId);
  }
  // For segment scope we just use all clients (mock simplification)
  return computeSummary(clients);
}

function periodLabel(period: ReportPeriod): string {
  if (period.preset === 'last_90d') return 'Últimos 90 dias';
  if (period.preset === 'last_30d') return 'Últimos 30 dias';
  return `${period.startDate || ''} — ${period.endDate || ''}`;
}

export function getReportPeriodLabel(period: ReportPeriod): string {
  return periodLabel(period);
}

// Seed data
const now = new Date();
function daysAgo(d: number): string {
  const date = new Date(now);
  date.setDate(date.getDate() - d);
  return date.toISOString();
}

let reports: Report[] = [
  {
    id: 'rpt-1', name: 'Relatório executivo — Fevereiro', type: 'executive_churn',
    scopeType: 'base', period: { preset: 'last_90d' },
    sections: [...allSections], format: 'pdf',
    createdAt: daysAgo(2), createdBy: 'João Vitor', status: 'ready',
    summary: computeSummary(mockClients),
  },
  {
    id: 'rpt-2', name: 'Clientes críticos — Fevereiro', type: 'clients_at_risk',
    scopeType: 'base', period: { preset: 'last_30d' },
    sections: ['Resumo executivo', 'Top clientes críticos', 'MRR em risco'], format: 'pdf',
    createdAt: daysAgo(5), createdBy: 'Ana Ferreira', status: 'ready',
    summary: computeSummary(mockClients.filter(c => c.riskClass === 'Crítico' || c.riskClass === 'Alto')),
  },
  {
    id: 'rpt-3', name: 'Drivers de risco — Janeiro', type: 'risk_drivers',
    scopeType: 'base', period: { preset: 'last_90d' },
    sections: ['Drivers de risco (SHAP) — agregados', 'Resumo executivo'], format: 'pdf',
    createdAt: daysAgo(12), createdBy: 'Carlos Mendes', status: 'ready',
    summary: computeSummary(mockClients),
  },
  {
    id: 'rpt-4', name: 'Enterprise em risco', type: 'segment_report',
    scopeType: 'segment', scopeId: 'seg-1', scopeName: 'Enterprise em risco crítico',
    period: { preset: 'last_90d' },
    sections: [...allSections], format: 'csv',
    createdAt: daysAgo(8), createdBy: 'João Vitor', status: 'ready',
    summary: computeSummary(mockClients.filter(c => c.segment === 'Enterprise')),
  },
  {
    id: 'rpt-5', name: 'Relatório executivo — Janeiro', type: 'executive_churn',
    scopeType: 'base', period: { preset: 'last_90d' },
    sections: [...allSections], format: 'pdf',
    createdAt: daysAgo(32), createdBy: 'Ana Ferreira', status: 'ready',
    summary: computeSummary(mockClients),
  },
  {
    id: 'rpt-6', name: 'Relatório Mid-Market', type: 'segment_report',
    scopeType: 'segment', scopeId: 'seg-2', scopeName: 'Mid-Market alto MRR',
    period: { preset: 'last_30d' },
    sections: ['Resumo executivo', 'Distribuição de risco (Crítico/Alto/Médio/Baixo)', 'MRR em risco'], format: 'link',
    createdAt: daysAgo(15), createdBy: 'Beatriz Lima', status: 'ready',
    summary: computeSummary(mockClients.filter(c => c.segment === 'Mid-Market')),
  },
  {
    id: 'rpt-7', name: 'Drivers Q4 2024', type: 'risk_drivers',
    scopeType: 'base', period: { preset: 'last_90d' },
    sections: ['Drivers de risco (SHAP) — agregados', 'Recomendações sugeridas'], format: 'pdf',
    createdAt: daysAgo(45), createdBy: 'Diego Santos', status: 'ready',
    summary: computeSummary(mockClients),
  },
  {
    id: 'rpt-8', name: 'Análise Banco Meridian', type: 'clients_at_risk',
    scopeType: 'client', scopeId: '2', scopeName: 'Banco Meridian',
    period: { preset: 'last_90d' },
    sections: ['Resumo executivo', 'Drivers de risco (SHAP) — agregados'], format: 'pdf',
    createdAt: daysAgo(3), createdBy: 'Carlos Mendes', status: 'ready',
    summary: computeSummary(mockClients.filter(c => c.id === '2')),
  },
  {
    id: 'rpt-9', name: 'Relatório executivo — Dezembro', type: 'executive_churn',
    scopeType: 'base', period: { preset: 'last_90d' },
    sections: [...allSections], format: 'pdf',
    createdAt: daysAgo(60), createdBy: 'João Vitor', status: 'ready',
    summary: computeSummary(mockClients),
  },
  {
    id: 'rpt-10', name: 'Export CSV — Clientes', type: 'clients_at_risk',
    scopeType: 'base', period: { preset: 'last_30d' },
    sections: ['Top clientes críticos'], format: 'csv',
    createdAt: daysAgo(1), createdBy: 'Ana Ferreira', status: 'ready',
    summary: computeSummary(mockClients),
  },
];

export function getReports(): Report[] {
  return [...reports];
}

export function getReportById(id: string): Report | undefined {
  return reports.find(r => r.id === id);
}

export function addReport(report: Omit<Report, 'id' | 'createdAt' | 'summary'>): Report {
  const newReport: Report = {
    ...report,
    id: `rpt-${Date.now()}`,
    createdAt: new Date().toISOString(),
    summary: buildReportSummary(report.scopeType, report.scopeId),
  };
  reports = [newReport, ...reports];
  return newReport;
}

export function updateReportStatus(id: string, status: ReportStatus): void {
  const idx = reports.findIndex(r => r.id === id);
  if (idx !== -1) reports[idx] = { ...reports[idx], status };
}

export function deleteReport(id: string): boolean {
  const len = reports.length;
  reports = reports.filter(r => r.id !== id);
  return reports.length < len;
}

export function getReportsLast30Days(): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  return reports.filter(r => new Date(r.createdAt) >= cutoff).length;
}

export function getLastReport(): Report | undefined {
  const ready = reports.filter(r => r.status === 'ready').sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return ready[0];
}
