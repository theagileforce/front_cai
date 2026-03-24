import { Client, mockClients, formatCurrency, RiskClass } from '@/lib/mock-data';
import { SegmentFilters, applyFilters } from './filters';

export interface Segment {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  filters: SegmentFilters;
}

export interface SegmentMetrics {
  clientCount: number;
  totalMrr: number;
  mrrAtRisk: number;
  riskCounts: Record<RiskClass, number>;
  avgHealthScore: number;
  healthHistory: { month: string; score: number }[];
  clients: Client[];
}

export function computeSegmentMetrics(segment: Segment): SegmentMetrics {
  const clients = applyFilters(mockClients, segment.filters);
  const totalMrr = clients.reduce((sum, c) => sum + c.mrr, 0);
  const mrrAtRisk = clients
    .filter(c => c.riskClass === 'Crítico' || c.riskClass === 'Alto' || c.risk90d >= 0.7)
    .reduce((sum, c) => sum + c.mrr, 0);

  const riskCounts: Record<RiskClass, number> = { Crítico: 0, Alto: 0, Médio: 0, Baixo: 0 };
  clients.forEach(c => { riskCounts[c.riskClass]++; });

  const avgHealthScore = clients.length > 0
    ? Math.round(clients.reduce((sum, c) => sum + c.healthScore, 0) / clients.length)
    : 0;

  const months = ['Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev'];
  const healthHistory = months.map((month, i) => ({
    month,
    score: Math.max(10, Math.min(100, avgHealthScore + Math.round((Math.random() - 0.4) * 15) + (5 - i) * 2)),
  }));

  return { clientCount: clients.length, totalMrr, mrrAtRisk, riskCounts, avgHealthScore, healthHistory, clients };
}

const defaultSegments: Segment[] = [
  {
    id: 'seg-1',
    name: 'Enterprise em risco crítico',
    description: 'Clientes Enterprise com risco crítico ou alto de churn',
    createdAt: '2025-02-15',
    filters: {
      customer_segment: { type: 'select', field: 'customer_segment', values: ['Enterprise'] },
      churn_risk_class: { type: 'select', field: 'churn_risk_class', values: ['Crítico', 'Alto'] },
    },
  },
  {
    id: 'seg-2',
    name: 'Mid-Market alto MRR',
    description: 'Clientes Mid-Market com MRR acima de R$ 10.000',
    createdAt: '2025-02-10',
    filters: {
      customer_segment: { type: 'select', field: 'customer_segment', values: ['Mid-Market'] },
      monthly_revenue: { type: 'numeric_range', field: 'monthly_revenue', min: 10000 },
    },
  },
  {
    id: 'seg-3',
    name: 'Baixo health score',
    description: 'Todos os clientes com health score abaixo de 50',
    createdAt: '2025-01-20',
    filters: {
      health_score: { type: 'numeric_range', field: 'health_score', max: 50 },
    },
  },
];

const STORAGE_KEY = 'churnai_segments';
const listeners = new Set<() => void>();

function loadSegments(): Segment[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...defaultSegments];
}

function saveSegments(nextSegments: Segment[]) {
  segments = nextSegments;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSegments));
  listeners.forEach((listener) => listener());
}

let segments: Segment[] = loadSegments();

export function subscribeSegments(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSegments(): Segment[] {
  return [...segments];
}

export function getSegmentsSnapshot(): Segment[] {
  return segments;
}

export function getSegmentById(id: string): Segment | undefined {
  return segments.find(s => s.id === id);
}

export function addSegment(segment: Omit<Segment, 'id' | 'createdAt'>): Segment {
  const newSegment: Segment = {
    ...segment,
    id: `seg-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  saveSegments([newSegment, ...segments]);
  return newSegment;
}

export function updateSegment(id: string, updates: Partial<Omit<Segment, 'id' | 'createdAt'>>): Segment | undefined {
  const current = segments.find((segment) => segment.id === id);
  if (!current) return undefined;

  const updatedSegment = { ...current, ...updates };
  saveSegments(segments.map((segment) => segment.id === id ? updatedSegment : segment));
  return updatedSegment;
}

export function deleteSegment(id: string): boolean {
  const nextSegments = segments.filter(s => s.id !== id);
  if (nextSegments.length === segments.length) return false;
  saveSegments(nextSegments);
  return true;
}

export interface SuggestedSegment {
  id: string;
  name: string;
  description: string;
  reason: string;
  filters: SegmentFilters;
  metrics: SegmentMetrics;
}

export function getSuggestedSegments(): SuggestedSegment[] {
  const suggestions: { name: string; description: string; reason: string; filters: SegmentFilters }[] = [
    {
      name: 'Maiores perdas potenciais',
      description: 'Alto MRR + risco crítico/alto',
      reason: 'Clientes com alto MRR e risco elevado representam as maiores perdas potenciais de receita.',
      filters: {
        monthly_revenue: { type: 'numeric_range', field: 'monthly_revenue', min: 10000 },
        churn_risk_class: { type: 'select', field: 'churn_risk_class', values: ['Crítico', 'Alto'] },
      },
    },
    {
      name: 'Mid-Market em ascensão de risco',
      description: 'Mid-Market com health score < 60',
      reason: 'Segmento Mid-Market com saúde deteriorando pode indicar problemas sistêmicos.',
      filters: {
        customer_segment: { type: 'select', field: 'customer_segment', values: ['Mid-Market'] },
        health_score: { type: 'numeric_range', field: 'health_score', max: 60 },
      },
    },
    {
      name: 'Risco alto + baixo health score',
      description: 'Clientes com risco ≥ 70% e HS < 50',
      reason: 'Combinação de alto risco e baixa saúde exige ação imediata.',
      filters: {
        churn_risk_score: { type: 'numeric_range', field: 'churn_risk_score', min: 0.7 },
        health_score: { type: 'numeric_range', field: 'health_score', max: 50 },
      },
    },
    {
      name: 'Enterprise saudáveis',
      description: 'Enterprise com health score > 70 e risco baixo',
      reason: 'Identifique oportunidades de upsell em contas saudáveis.',
      filters: {
        customer_segment: { type: 'select', field: 'customer_segment', values: ['Enterprise'] },
        health_score: { type: 'numeric_range', field: 'health_score', min: 70 },
        churn_risk_class: { type: 'select', field: 'churn_risk_class', values: ['Baixo', 'Médio'] },
      },
    },
  ];

  return suggestions
    .map((s, i) => {
      const tempSegment: Segment = { id: `sug-${i}`, name: s.name, description: s.description, createdAt: '', filters: s.filters };
      const metrics = computeSegmentMetrics(tempSegment);
      return { ...s, id: `sug-${i}`, metrics };
    })
    .filter(s => s.metrics.clientCount >= 2 && s.metrics.totalMrr >= 5000);
}
