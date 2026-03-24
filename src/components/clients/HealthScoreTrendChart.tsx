import { useMemo, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getHealthScoreHistory } from '@/lib/mock-data';

interface HealthScoreTrendChartProps {
  clientId: string;
}

export function HealthScoreTrendChart({ clientId }: HealthScoreTrendChartProps) {
  const [period, setPeriod] = useState<'6m' | '12m'>('6m');

  const history = useMemo(() => getHealthScoreHistory(clientId, period), [clientId, period]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-medium">Health Score (evolução)</h3>
          <p className="text-xs text-muted-foreground">Acompanhe a tendência dos últimos períodos.</p>
        </div>
        <Tabs value={period} onValueChange={(value) => setPeriod(value as '6m' | '12m')}>
          <TabsList>
            <TabsTrigger value="6m">6 meses</TabsTrigger>
            <TabsTrigger value="12m">12 meses</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={28} />
          <Tooltip />
          <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3, fill: 'hsl(var(--primary))' }} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
