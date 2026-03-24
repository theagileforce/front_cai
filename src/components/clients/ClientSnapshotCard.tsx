import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Client, formatCurrency, formatRiskPercent, getRiskBadgeClass } from '@/lib/mock-data';
import { Info } from 'lucide-react';

interface ClientSnapshotCardProps {
  client: Client;
}

export function ClientSnapshotCard({ client }: ClientSnapshotCardProps) {
  return (
    <Card className="rounded-2xl border-border/80 bg-card shadow-sm">
      <CardContent className="py-5">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback className="bg-accent text-accent-foreground">{client.avatar}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1">
              <div className="font-semibold text-lg leading-none">{client.name}</div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span>{client.plan}</span>
                <span>·</span>
                <span>{client.segment}</span>
                <span>·</span>
                <Badge variant={client.status === 'Ativo' ? 'default' : 'secondary'} className="text-[10px]">
                  {client.status}
                </Badge>
                <span>·</span>
                <span>{client.ownerTeam}</span>
                <span>·</span>
                <span>CSM: {client.csm.name}</span>
              </div>
            </div>
          </div>

          <div className="grid w-full gap-4 border-t border-border/60 pt-4 sm:grid-cols-3 xl:w-auto xl:min-w-[520px] xl:border-t-0 xl:pt-0">
            <div className="space-y-1 xl:justify-self-end">
              <div className="flex items-center gap-1 text-muted-foreground xl:justify-end">
                <span>MRR</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" className="inline-flex items-center text-muted-foreground transition-colors hover:text-foreground">
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      MRR = Monthly Recurring Revenue
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="font-semibold leading-none">{formatCurrency(client.mrr)}</div>
            </div>

            <div className="space-y-1 xl:justify-self-end">
              <div className="flex items-center gap-1 text-muted-foreground xl:justify-end">
                <span>MRA</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" className="inline-flex items-center text-muted-foreground transition-colors hover:text-foreground">
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      MRA = Monthly Recurring Anual
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="font-semibold leading-none">{formatCurrency(client.mra)}</div>
            </div>

            <div className="space-y-1 xl:justify-self-end">
              <div className="text-muted-foreground">Risco (90d)</div>
              <div className="flex items-center gap-2 xl:justify-end">
                <span className="font-semibold leading-none">{formatRiskPercent(client.risk90d)}</span>
                <Badge variant="outline" className={getRiskBadgeClass(client.riskClass)}>
                  {client.riskClass}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
