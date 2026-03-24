import { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TopNav } from '@/components/shell/TopNav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FiltersBar } from '@/components/views/FiltersBar';
import { MrrAtRiskKpiCard } from '@/components/dashboard/MrrAtRiskKpiCard';
import { ChurnOverTimeChartCard } from '@/components/dashboard/ChurnOverTimeChartCard';
import { AgentInsightsPanel } from '@/components/dashboard/AgentInsightsPanel';

import {
  mockClients,
  getDrivers,
  formatCurrency,
  RiskClass,
} from '@/lib/mock-data';
import { defaultFilters, ViewFilters } from '@/lib/views/mockViews';
import { computeRiskTrend } from '@/lib/views/viewFilters';
import {
  computeMrrAtRiskSummary,
  computeOverviewKpis,
  computeStatusSummary,
  getOverviewClients,
} from '@/lib/metrics/overviewMetrics';
import { generateAgentInsights } from '@/lib/metrics/insights';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { AlertTriangle, DollarSign, TrendingUp, FileText, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useSegmentsStore } from '@/hooks/use-segments-store';
import { applyFilters } from '@/lib/segments/filters';

function KpiTitleWithTooltip({ icon: Icon, title }: { icon: typeof AlertTriangle; title: string; tooltip: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <span>{title}</span>
    </div>
  );
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const segments = useSegmentsStore();
  const [currentFilters, setCurrentFilters] = useState<ViewFilters>({ ...defaultFilters });
  const [insightsRotation, setInsightsRotation] = useState(0);
  const invalidSegmentToastRef = useRef<string | null>(null);

  const scopeParam = searchParams.get('scope');
  const segmentIdParam = searchParams.get('segmentId');
  const selectedScopeValue = scopeParam === 'segment' && segmentIdParam ? segmentIdParam : 'global';
  const selectedSegment = useMemo(
    () => segments.find((segment) => segment.id === segmentIdParam),
    [segments, segmentIdParam]
  );

  useEffect(() => {
    if (selectedScopeValue === 'global') {
      invalidSegmentToastRef.current = null;
      return;
    }

    if (selectedSegment) {
      invalidSegmentToastRef.current = null;
      return;
    }

    if (invalidSegmentToastRef.current !== segmentIdParam) {
      toast.error('O segmento selecionado não está mais disponível. Voltamos para a empresa inteira.');
      invalidSegmentToastRef.current = segmentIdParam;
    }

    setSearchParams({ scope: 'global' }, { replace: true });
  }, [segmentIdParam, selectedScopeValue, selectedSegment, setSearchParams]);

  const handleAnalysisScopeChange = useCallback((value: string) => {
    if (value === 'global') {
      setSearchParams({ scope: 'global' });
      return;
    }

    setSearchParams({ scope: 'segment', segmentId: value });
  }, [setSearchParams]);

  const handleResetFilters = useCallback(() => {
    setCurrentFilters({ ...defaultFilters });
  }, []);

  const handleToggleTopRiskFilter = useCallback((riskClass: RiskClass) => {
    setCurrentFilters((prev) => ({
      ...prev,
      plans: [],
      riskClasses: prev.riskClasses.includes(riskClass)
        ? prev.riskClasses.filter((value) => value !== riskClass)
        : [...prev.riskClasses, riskClass],
    }));
  }, []);

  const analysisScopeOptions = useMemo(
    () => [
      { value: 'global', label: 'Empresa inteira (Visão geral)' },
      ...segments.map((segment) => ({ value: segment.id, label: segment.name })),
    ],
    [segments]
  );

  const scopedBaseClients = useMemo(
    () => selectedSegment ? applyFilters(mockClients, selectedSegment.filters) : mockClients,
    [selectedSegment]
  );
  const scopeClients = useMemo(() => getOverviewClients(scopedBaseClients, currentFilters), [scopedBaseClients, currentFilters]);
  const activeRiskFilters = useMemo<RiskClass[]>(() => currentFilters.riskClasses, [currentFilters.riskClasses]);
  const focusStatus = activeRiskFilters.length === 1 ? activeRiskFilters[0] : null;
  const filteredClients = useMemo(
    () => activeRiskFilters.length === 0 ? scopeClients : scopeClients.filter(c => activeRiskFilters.includes(c.riskClass)),
    [scopeClients, activeRiskFilters]
  );
  const overviewKpis = useMemo(() => computeOverviewKpis(filteredClients, focusStatus), [filteredClients, focusStatus]);
  const statusSummary = useMemo(() => computeStatusSummary(scopeClients), [scopeClients]);
  const mrrAtRiskSummary = useMemo(() => computeMrrAtRiskSummary(scopeClients, activeRiskFilters), [scopeClients, activeRiskFilters]);
  const riskTrend = useMemo(() => computeRiskTrend(filteredClients), [filteredClients]);
  const drivers = useMemo(() => filteredClients.length === 0 ? [] : getDrivers().sort((a, b) => b.impact - a.impact), [filteredClients]);
  const insights = useMemo(() => generateAgentInsights({
    periodPreset: currentFilters.periodPreset,
    activeRiskFilters,
    statusSummary,
    topDriver: drivers[0],
    newCritical7d: overviewKpis.newCritical7d,
    rotationIndex: insightsRotation,
  }), [activeRiskFilters, currentFilters.periodPreset, drivers, insightsRotation, overviewKpis.newCritical7d, statusSummary]);

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-[1400px] space-y-5 px-6 py-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Visão geral</h1>
            <p className="text-sm text-muted-foreground">Acompanhe churn, receita em risco e os drivers com mais impacto.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <Link to="/clientes">
                <Users className="h-4 w-4" />
                Ver clientes
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <Link to="/relatorios">
                <FileText className="h-4 w-4" />
                Gerar relatório
              </Link>
            </Button>
          </div>
        </div>

        <FiltersBar
          filters={{ ...currentFilters, plans: [] }}
          defaultFilters={{ ...defaultFilters, plans: [] }}
          onChange={(filters) => setCurrentFilters({ ...filters, plans: [] })}
          onReset={handleResetFilters}
          showPlanFilter={false}
          analysisScopeOptions={analysisScopeOptions}
          analysisScopeValue={selectedScopeValue}
          onAnalysisScopeChange={handleAnalysisScopeChange}
          analysisScopeHelperText={selectedSegment ? 'Mostrando apenas clientes do segmento selecionado.' : 'Mostrando métricas da empresa inteira.'}
          activeSegmentHref={selectedSegment ? `/segmentos/${selectedSegment.id}` : undefined}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
          <Card className="h-full min-h-[188px] rounded-2xl border-border/80 bg-card shadow-sm">
            <CardHeader className="pb-0">
              <KpiTitleWithTooltip
                icon={AlertTriangle}
                title={overviewKpis.clientsTitle}
                tooltip="Considera clientes com risco de churn ≥ Médio dentro do período selecionado. Em foco, mostra apenas a faixa ativa."
              />
            </CardHeader>
            <CardContent className="flex min-h-[120px] flex-col justify-between pt-8">
              <div className="text-4xl font-medium tracking-tight text-foreground">{overviewKpis.clientsValue}</div>
              <p className="text-sm leading-relaxed text-muted-foreground">{overviewKpis.clientsDescription}</p>
            </CardContent>
          </Card>

          <Card className="h-full min-h-[188px] rounded-2xl border-border/80 bg-card shadow-sm">
            <CardHeader className="pb-0">
              <KpiTitleWithTooltip
                icon={DollarSign}
                title={overviewKpis.mrrTitle}
                tooltip="Soma o MRR dos clientes em atenção no período. Quando um único risco está ativo, o valor respeita apenas esse filtro."
              />
            </CardHeader>
            <CardContent className="flex min-h-[120px] flex-col justify-between pt-8">
              <div className="text-4xl font-medium tracking-tight text-foreground">{formatCurrency(overviewKpis.mrrValue)}</div>
              <p className="text-sm leading-relaxed text-muted-foreground">{overviewKpis.mrrDescription}</p>
            </CardContent>
          </Card>

          <MrrAtRiskKpiCard
            distributionCountsByRisk={statusSummary}
            mrrAtRiskValue={mrrAtRiskSummary.value}
            activeRiskFilter={activeRiskFilters}
            secondaryText={mrrAtRiskSummary.description}
            note={mrrAtRiskSummary.note}
            onToggleRiskClass={handleToggleTopRiskFilter}
          />

          <Card className="h-full min-h-[188px] rounded-2xl border-border/80 bg-card shadow-sm">
            <CardHeader className="pb-0">
              <KpiTitleWithTooltip
                icon={TrendingUp}
                title="Novos críticos (7d)"
                tooltip="Clientes que entraram em estado crítico nos últimos 7 dias. Este indicador permanece ancorado em Crítico mesmo com outros filtros ativos."
              />
            </CardHeader>
            <CardContent className="flex min-h-[120px] flex-col justify-between pt-8">
              <div className="text-4xl font-medium tracking-tight text-[hsl(var(--risk-critical))]">{overviewKpis.newCritical7d}</div>
              <p className="text-sm leading-relaxed text-muted-foreground">{overviewKpis.newCriticalDescription}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_1fr]">
          <ChurnOverTimeChartCard
            clientsInScope={scopeClients}
            activeRiskFilters={activeRiskFilters}
            periodPreset={currentFilters.periodPreset}
          />
          <Card className="rounded-2xl border-border/80 bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Drivers de risco (SHAP) com mais impacto</CardTitle>
            </CardHeader>
            <CardContent>
              {drivers.length === 0 ? (
                <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                  Sem dados suficientes para este filtro.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={drivers} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${Math.round(v * 100)}%`} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11, textAnchor: 'start', dx: -140 }} tickLine={false} axisLine={false} width={148} />
                    <RechartsTooltip formatter={(v: number) => `${Math.round(v * 100)}%`} />
                    <Bar dataKey="impact" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-2xl border-border/80 bg-card shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Distribuição de risco (últimos {currentFilters.periodPreset === '30d' ? '30' : currentFilters.periodPreset === '180d' ? '180' : currentFilters.periodPreset === 'custom' ? 'X' : '90'} dias)</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[320px] flex-col justify-end px-6 pb-5 pt-2">
              {filteredClients.length === 0 ? (
                <div className="flex h-[260px] items-center justify-center rounded-md border border-dashed border-border/70 text-sm text-muted-foreground">
                  Sem dados suficientes para este filtro.
                </div>
              ) : (
                <div className="flex flex-1 items-end rounded-lg border border-border/50 bg-card/40 px-3 pb-2 pt-5">
                  <ResponsiveContainer width="100%" height={248}>
                    <BarChart data={riskTrend} margin={{ left: 4, right: 12, top: 16, bottom: 0 }} barCategoryGap={18}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                      <RechartsTooltip />
                      <Bar dataKey="Crítico" fill="hsl(var(--risk-critical))" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Alto" fill="hsl(var(--risk-high))" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Médio" fill="hsl(var(--risk-medium))" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Baixo" fill="hsl(var(--risk-low))" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <AgentInsightsPanel insights={insights} onRefresh={() => setInsightsRotation((value) => value + 1)} />
        </div>
      </main>
    </div>
  );
}
