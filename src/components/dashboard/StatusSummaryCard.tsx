import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatCurrency, RiskClass } from '@/lib/mock-data';
import { Info } from 'lucide-react';

export interface StatusSummaryItem {
  status: RiskClass;
  clientsCount: number;
  mrrRaw: number;
  mrrAtRiskDisplay: number;
}

interface StatusSummaryCardProps {
  dataByStatus: StatusSummaryItem[];
  activeRiskFilter: string[];
  focusStatus?: string | null;
}

export function StatusSummaryCard({ dataByStatus, activeRiskFilter, focusStatus }: StatusSummaryCardProps) {
  const isFocusMode = !!focusStatus && activeRiskFilter.length === 1;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          Resumo por status
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Entenda como o MRR em risco é calculado"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs leading-relaxed">
                Baixo é considerado saudável, então exibimos MRR em risco como R$ 0. Em Médio/Alto/Crítico mostramos o MRR associado aos clientes em atenção.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {dataByStatus.map((item) => {
          const isActive = focusStatus === item.status;
          const isMuted = isFocusMode && !isActive;

          return (
            <div
              key={item.status}
              className={cn(
                'flex items-center justify-between rounded-md border border-border px-3 py-2 transition-colors',
                isActive && 'bg-accent/50 border-primary/30',
                isMuted && 'opacity-60'
              )}
            >
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn('shrink-0', `risk-badge-${item.status.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('critico', 'critico')}`)}>
                  {item.status}
                </Badge>
                <div className="text-sm">
                  <p className="font-medium">{item.clientsCount} clientes</p>
                  {isMuted && <p className="text-xs text-muted-foreground">fora do filtro</p>}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">MRR em risco: {formatCurrency(item.mrrAtRiskDisplay)}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
