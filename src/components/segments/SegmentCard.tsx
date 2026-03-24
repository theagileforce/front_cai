import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Segment, computeSegmentMetrics } from '@/lib/segments/mockSegments';
import { formatCurrency } from '@/lib/mock-data';
import { useNavigate } from 'react-router-dom';
import { Users, DollarSign, AlertTriangle } from 'lucide-react';

interface SegmentCardProps {
  segment: Segment;
}

export function SegmentCard({ segment }: SegmentCardProps) {
  const navigate = useNavigate();
  const metrics = computeSegmentMetrics(segment);
  const description = segment.description?.trim() || 'Sem descrição';

  return (
    <TooltipProvider>
      <Card
        className="cursor-pointer rounded-2xl border-border/80 bg-card transition-shadow hover:shadow-md"
        onClick={() => navigate(`/segmentos/${segment.id}`)}
      >
        <CardContent className="px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{segment.name}</h3>
                </TooltipTrigger>
                <TooltipContent>{segment.name}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</p>
                </TooltipTrigger>
                <TooltipContent>{description}</TooltipContent>
              </Tooltip>
              <p className="mt-1 text-[10px] text-muted-foreground">Criado em {segment.createdAt}</p>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <div className="text-center">
                <div className="mb-0.5 flex items-center gap-1 text-muted-foreground">
                  <Users className="h-3 w-3" />
                  <span className="text-[10px]">Empresas</span>
                </div>
                <span className="text-sm font-semibold">{metrics.clientCount}</span>
              </div>
              <div className="text-center">
                <div className="mb-0.5 flex items-center gap-1 text-muted-foreground">
                  <DollarSign className="h-3 w-3" />
                  <span className="text-[10px]">MRR total</span>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(metrics.totalMrr)}</span>
              </div>
              <div className="text-center">
                <div className="mb-0.5 flex items-center gap-1 text-muted-foreground">
                  <AlertTriangle className="h-3 w-3" />
                  <span className="text-[10px]">MRR risco</span>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(metrics.mrrAtRisk)}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center">
              <div className="flex flex-col gap-0.5">
                {metrics.riskCounts.Crítico > 0 && (
                  <Badge variant="outline" className="risk-badge-critico justify-center text-[10px]">{metrics.riskCounts.Crítico} Crítico</Badge>
                )}
                {metrics.riskCounts.Alto > 0 && (
                  <Badge variant="outline" className="risk-badge-alto justify-center text-[10px]">{metrics.riskCounts.Alto} Alto</Badge>
                )}
                {metrics.riskCounts.Médio > 0 && (
                  <Badge variant="outline" className="risk-badge-medio justify-center text-[10px]">{metrics.riskCounts.Médio} Médio</Badge>
                )}
                {metrics.riskCounts.Baixo > 0 && (
                  <Badge variant="outline" className="risk-badge-baixo justify-center text-[10px]">{metrics.riskCounts.Baixo} Baixo</Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
