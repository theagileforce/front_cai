import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatCurrency, RiskClass } from '@/lib/mock-data';
import { StatusSummaryMetric } from '@/lib/metrics/overviewMetrics';
import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';

interface MrrAtRiskKpiCardProps {
  distributionCountsByRisk: StatusSummaryMetric[];
  mrrAtRiskValue: number;
  activeRiskFilter: RiskClass[];
  secondaryText: string;
  note?: string;
  onToggleRiskClass: (riskClass: RiskClass) => void;
}

export function MrrAtRiskKpiCard({
  distributionCountsByRisk,
  mrrAtRiskValue,
  activeRiskFilter,
  secondaryText,
  note,
  onToggleRiskClass,
}: MrrAtRiskKpiCardProps) {
  return (
    <Card className="h-full min-h-[188px] rounded-2xl border-border/80 bg-card shadow-sm">
      <CardHeader className="pb-0">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
            <ArrowUpRight className="h-4 w-4" />
          </span>
          <span>MRR em risco</span>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-[120px] flex-col justify-between pt-8">
        <div className="text-4xl font-medium tracking-tight text-foreground">{formatCurrency(mrrAtRiskValue)}</div>

        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">{secondaryText}</p>

          <div className="flex flex-wrap gap-1.5">
            {distributionCountsByRisk.map((item) => {
              const isActive = activeRiskFilter.includes(item.status);

              return (
                <Badge
                  key={item.status}
                  variant="outline"
                  className={cn(
                    'cursor-pointer px-2 py-0.5 text-[10px] font-normal transition-colors',
                    isActive
                      ? 'border-primary bg-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:border-primary hover:bg-secondary hover:text-secondary-foreground'
                  )}
                  onClick={() => onToggleRiskClass(item.status)}
                >
                  {item.clientsCount} {item.status}
                </Badge>
              );
            })}
          </div>

          {note && <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

