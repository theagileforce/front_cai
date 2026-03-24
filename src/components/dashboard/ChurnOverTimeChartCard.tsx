import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PeriodPreset } from '@/lib/views/mockViews';
import { RiskClass, formatRiskPercent } from '@/lib/mock-data';
import { getChurnSeries, getPeriodLabelShort } from '@/lib/metrics/churnSeries';

interface ChurnOverTimeChartCardProps {
  clientsInScope: Array<{ id: string; riskClass: RiskClass }>;
  activeRiskFilters: RiskClass[];
  periodPreset: PeriodPreset;
}

export function ChurnOverTimeChartCard({ clientsInScope, activeRiskFilters, periodPreset }: ChurnOverTimeChartCardProps) {
  const [metricMode, setMetricMode] = useState<'count' | 'rate'>('count');
  const [granularity, setGranularity] = useState<'monthly' | 'weekly'>('monthly');

  const chartData = useMemo(
    () => getChurnSeries({ clientsInScope, activeRiskFilters, periodPreset, granularity }),
    [clientsInScope, activeRiskFilters, periodPreset, granularity]
  );

  const periodLabel = getPeriodLabelShort(periodPreset);
  const hasData = chartData.some((item) => item.churnedCount > 0 || item.churnRatePct > 0);

  return (
    <Card className="rounded-2xl border-border/80 bg-card shadow-sm">
      <CardHeader className="flex flex-col gap-3 space-y-0 md:flex-row md:items-start md:justify-between">
        <div>
          <CardTitle className="text-sm font-medium">Churn ao longo do tempo</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Clientes perdidos por período</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={metricMode} onValueChange={(value) => setMetricMode(value as 'count' | 'rate')}>
            <TabsList className="h-8">
              <TabsTrigger value="count" className="text-xs">Contagem</TabsTrigger>
              <TabsTrigger value="rate" className="text-xs">Taxa (%)</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={granularity} onValueChange={(value) => setGranularity(value as 'monthly' | 'weekly')}>
            <SelectTrigger className="h-8 w-[120px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Mensal</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            Sem dados de churn para este recorte.
          </div>
        ) : metricMode === 'count' ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ left: 0, right: 8, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
              <Tooltip formatter={(value: number) => [`${value} clientes`, 'Perdidos']} labelFormatter={(label) => `${label} • ${periodLabel}`} />
              <Bar dataKey="churnedCount" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ left: 0, right: 8, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={40} tickFormatter={(value) => `${value}%`} />
              <Tooltip formatter={(value: number) => [formatRiskPercent(value / 100), 'Taxa de churn']} labelFormatter={(label) => `${label} • ${periodLabel}`} />
              <Line type="monotone" dataKey="churnRatePct" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3, fill: 'hsl(var(--primary))' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
