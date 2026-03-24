import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Client,
  formatCurrency,
  formatRiskPercent,
  getDrivers,
  getHealthScoreHistory,
  getRiskBadgeClass,
  getRiskClass,
} from '@/lib/mock-data';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';


interface CustomerPreviewSheetProps {
  client: Client | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerPreviewSheet({ client, open, onOpenChange }: CustomerPreviewSheetProps) {
  const navigate = useNavigate();
  if (!client) return null;

  const history = getHealthScoreHistory(client.id);
  const drivers = getDrivers().slice(0, 5);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] overflow-y-auto sm:w-[520px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-accent text-accent-foreground text-sm">{client.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <div className="text-base font-semibold">{client.name}</div>
              <div className="text-sm font-normal text-muted-foreground">{client.plan} · {client.segment}</div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground">MRR</div>
              <div className="text-sm font-semibold">{formatCurrency(client.mrr)}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground">MRA</div>
              <div className="text-sm font-semibold">{formatCurrency(client.mra)}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground">CSM</div>
              <div className="text-sm font-semibold">{client.csm.name}</div>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Health Score</span>
              <span className="text-sm font-semibold">{client.healthScore}</span>
            </div>
            <Progress value={client.healthScore} className="h-2" />
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-medium">Risco de churn</h4>
            <div className="space-y-3">
              {[
                { label: '30 dias', value: client.risk30d },
                { label: '60 dias', value: client.risk60d },
                { label: '90 dias', value: client.risk90d },
              ].map((item) => {
                const riskClass = getRiskClass(item.value);

                return (
                  <div key={item.label} className="rounded-2xl border border-border/80 bg-card px-3 py-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium">{item.label}</span>
                      <Badge variant="outline" className={getRiskBadgeClass(riskClass)}>
                        {formatRiskPercent(item.value)}
                      </Badge>
                    </div>
                    <Progress value={item.value * 100} className="h-2" />
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-medium">Evolução do Health Score</h4>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} hide />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-medium">Top 5 drivers de risco</h4>
            <div className="space-y-2">
              {drivers.map((driver) => (
                <div key={driver.name} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{driver.name}</span>
                  <Badge variant="outline" className={driver.direction === 'negative' ? 'risk-badge-alto' : 'risk-badge-baixo'}>
                    {Math.round(driver.impact * 100)}%
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Button className="w-full" onClick={() => { onOpenChange(false); navigate(`/clientes/${client.id}`); }}>
              Abrir página do cliente
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
