import { RiskClass } from '@/lib/mock-data';

export type PeriodPreset = '30d' | '90d' | '180d' | 'custom';

export interface ViewFilters {
  periodPreset: PeriodPreset;
  dateRange?: { from: string; to: string };
  segmentIds: string[];
  riskClasses: RiskClass[];
  plans: string[];
  customerSegments: string[];
  mrrRange?: { min?: number; max?: number };
  csmIds: string[];
}

export interface SavedView {
  id: string;
  name: string;
  description?: string;
  filters: ViewFilters;
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const defaultFilters: ViewFilters = {
  periodPreset: '90d',
  segmentIds: [],
  riskClasses: [],
  plans: [],
  customerSegments: [],
  csmIds: [],
};

const defaultViews: SavedView[] = [
  {
    id: 'view-exec',
    name: 'Visão Executiva',
    description: 'Visão geral de toda a base com período padrão de 90 dias',
    filters: { ...defaultFilters },
    isDefault: true,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
  },
  {
    id: 'view-critical',
    name: 'Risco Crítico',
    description: 'Foco em clientes com risco crítico de churn',
    filters: { ...defaultFilters, riskClasses: ['Crítico'] },
    createdAt: '2025-01-15',
    updatedAt: '2025-01-15',
  },
  {
    id: 'view-enterprise',
    name: 'Enterprise',
    description: 'Clientes do segmento Enterprise',
    filters: { ...defaultFilters, customerSegments: ['Enterprise'] },
    createdAt: '2025-01-20',
    updatedAt: '2025-01-20',
  },
  {
    id: 'view-high-mrr',
    name: 'MRR alto',
    description: 'Clientes com MRR acima de R$ 10.000',
    filters: { ...defaultFilters, mrrRange: { min: 10000 } },
    createdAt: '2025-02-01',
    updatedAt: '2025-02-01',
  },
  {
    id: 'view-csm',
    name: 'CSM — Minha carteira',
    description: 'Clientes da carteira de Ana Ferreira',
    filters: { ...defaultFilters, csmIds: ['Ana Ferreira'] },
    createdAt: '2025-02-10',
    updatedAt: '2025-02-10',
  },
];

const STORAGE_KEY = 'churnai_saved_views';

function loadViews(): SavedView[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...defaultViews];
}

function saveViews(views: SavedView[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(views));
}

let views = loadViews();

export function getViews(): SavedView[] {
  return [...views];
}

export function getViewById(id: string): SavedView | undefined {
  return views.find(v => v.id === id);
}

export function addView(view: Omit<SavedView, 'id' | 'createdAt' | 'updatedAt'>): SavedView {
  const now = new Date().toISOString();
  const newView: SavedView = {
    ...view,
    id: `view-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };
  views = [newView, ...views];
  saveViews(views);
  return newView;
}

export function updateView(id: string, updates: Partial<Omit<SavedView, 'id' | 'createdAt'>>): SavedView | undefined {
  const idx = views.findIndex(v => v.id === id);
  if (idx === -1) return undefined;
  views[idx] = { ...views[idx], ...updates, updatedAt: new Date().toISOString() };
  saveViews(views);
  return views[idx];
}

export function deleteView(id: string): boolean {
  const view = views.find(v => v.id === id);
  if (!view || view.isDefault) return false;
  views = views.filter(v => v.id !== id);
  saveViews(views);
  return true;
}

export function duplicateView(id: string): SavedView | undefined {
  const source = views.find(v => v.id === id);
  if (!source) return undefined;
  return addView({
    name: `${source.name} (cópia)`,
    description: source.description,
    filters: { ...source.filters },
  });
}

export function resetViews() {
  views = [...defaultViews];
  saveViews(views);
}
