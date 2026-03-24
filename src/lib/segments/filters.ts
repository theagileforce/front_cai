import { Client } from '@/lib/mock-data';

export type FilterOperator = 'in' | 'range' | 'date_range';

export interface SelectFilter {
  type: 'select';
  field: string;
  values: string[];
}

export interface NumericRangeFilter {
  type: 'numeric_range';
  field: string;
  min?: number;
  max?: number;
}

export interface DateRangeFilter {
  type: 'date_range';
  field: string;
  from?: string;
  to?: string;
}

export type SegmentFilter = SelectFilter | NumericRangeFilter | DateRangeFilter;

export interface SegmentFilters {
  [key: string]: SegmentFilter;
}

// Map filter field keys to actual Client properties
function getClientValue(client: Client, field: string): unknown {
  const fieldMap: Record<string, (c: Client) => unknown> = {
    // customer_master
    customer_segment: c => c.segment,
    industry_segment: c => c.industry,
    contract_start_date: c => c.contractStart,
    current_plan_name: c => c.plan,
    csm_id: c => c.csm.name,
    // customer_snapshot
    monthly_revenue: c => c.mrr,
    billing_cycle: c => c.billingCycle,
    logins_count_30d: c => Math.round(c.healthScore * 0.8),
    active_days_30d: c => Math.round(c.healthScore * 0.3),
    support_tickets_open_30d: c => Math.max(0, Math.round((100 - c.healthScore) * 0.15)),
    support_tickets_opened_30d: c => Math.max(0, Math.round((100 - c.healthScore) * 0.2)),
    support_tickets_resolved_30d: c => Math.max(0, Math.round((100 - c.healthScore) * 0.1)),
    nps_score_30d: c => Math.round(c.healthScore * 0.9 + 10),
    // model_predictions
    churn_risk_score: c => c.risk90d,
    churn_risk_class: c => c.riskClass,
    health_score: c => c.healthScore,
  };
  return fieldMap[field]?.(client);
}

export function applyFilters(clients: Client[], filters: SegmentFilters): Client[] {
  const activeFilters = Object.values(filters).filter(f => {
    if (f.type === 'select') return f.values.length > 0;
    if (f.type === 'numeric_range') return f.min !== undefined || f.max !== undefined;
    if (f.type === 'date_range') return f.from !== undefined || f.to !== undefined;
    return false;
  });

  if (activeFilters.length === 0) return clients;

  return clients.filter(client => {
    return activeFilters.every(filter => {
      const value = getClientValue(client, filter.field);

      if (filter.type === 'select') {
        return filter.values.includes(String(value));
      }
      if (filter.type === 'numeric_range') {
        const num = Number(value);
        if (filter.min !== undefined && num < filter.min) return false;
        if (filter.max !== undefined && num > filter.max) return false;
        return true;
      }
      if (filter.type === 'date_range') {
        const dateStr = String(value);
        if (filter.from && dateStr < filter.from) return false;
        if (filter.to && dateStr > filter.to) return false;
        return true;
      }
      return true;
    });
  });
}

export interface FilterFieldDef {
  key: string;
  label: string;
  type: 'select' | 'numeric_range' | 'date_range';
  group: string;
  options?: string[];
  min?: number;
  max?: number;
}

export const filterFields: FilterFieldDef[] = [
  // customer_master
  { key: 'customer_segment', label: 'Segmento de cliente', type: 'select', group: 'customer_master', options: ['SMB', 'Mid-Market', 'Enterprise'] },
  { key: 'industry_segment', label: 'Segmento de indústria', type: 'select', group: 'customer_master', options: ['Tecnologia', 'Financeiro', 'Logística', 'Educação', 'Saúde', 'Varejo', 'Agronegócio', 'Mídia', 'Pet', 'Seguros', 'Alimentação', 'Jurídico', 'Energia', 'Construção'] },
  { key: 'contract_start_date', label: 'Data início do contrato', type: 'date_range', group: 'customer_master' },
  { key: 'current_plan_name', label: 'Plano atual', type: 'select', group: 'customer_master', options: ['Starter', 'Growth', 'Enterprise'] },
  { key: 'csm_id', label: 'CSM responsável', type: 'select', group: 'customer_master', options: ['Ana Ferreira', 'Carlos Mendes', 'Beatriz Lima', 'Diego Santos'] },
  // customer_snapshot
  { key: 'monthly_revenue', label: 'Receita mensal (MRR)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 100000 },
  { key: 'billing_cycle', label: 'Ciclo de cobrança', type: 'select', group: 'customer_snapshot', options: ['Mensal', 'Anual'] },
  { key: 'logins_count_30d', label: 'Logins (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 100 },
  { key: 'active_days_30d', label: 'Dias ativos (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 30 },
  { key: 'support_tickets_open_30d', label: 'Tickets abertos (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 20 },
  { key: 'support_tickets_opened_30d', label: 'Tickets criados (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 20 },
  { key: 'support_tickets_resolved_30d', label: 'Tickets resolvidos (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 20 },
  { key: 'nps_score_30d', label: 'NPS Score (30d)', type: 'numeric_range', group: 'customer_snapshot', min: 0, max: 100 },
  // model_predictions
  { key: 'churn_risk_score', label: 'Score de risco de churn', type: 'numeric_range', group: 'model_predictions', min: 0, max: 1 },
  { key: 'churn_risk_class', label: 'Classe de risco de churn', type: 'select', group: 'model_predictions', options: ['Crítico', 'Alto', 'Médio', 'Baixo'] },
  { key: 'health_score', label: 'Health Score', type: 'numeric_range', group: 'model_predictions', min: 0, max: 100 },
];

export const filterGroups: Record<string, string> = {
  customer_master: 'Cadastro do cliente',
  customer_snapshot: 'Snapshot do cliente',
  model_predictions: 'Previsões do modelo',
};
