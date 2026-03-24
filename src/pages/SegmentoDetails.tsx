import { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { TopNav } from '@/components/shell/TopNav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { DataTable } from '@/components/table/DataTable';
import { CustomerPreviewSheet } from '@/components/clients/CustomerPreviewSheet';
import { SegmentBuilderSheet } from '@/components/segments/SegmentBuilderSheet';
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  computeSegmentMetrics, updateSegment, deleteSegment
} from '@/lib/segments/mockSegments';
import {
  formatCurrency, formatRiskPercent, getRiskBadgeClass, getDrivers,
  Client
} from '@/lib/mock-data';
import { ColumnDef } from '@tanstack/react-table';
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip,
  BarChart, Bar, CartesianGrid, Cell
} from 'recharts';
import {
  ChevronRight, AlertTriangle, DollarSign, ShieldAlert, Heart,
  Edit, Trash2, Clock
} from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from '@/hooks/use-toast';
import { SegmentFilters } from '@/lib/segments/filters';
import { useSegmentsStore } from '@/hooks/use-segments-store';

const clientColumns: ColumnDef<Client>[] = [
  {
    accessorKey: 'name',
    header: 'Cliente',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7">
          <AvatarFallback className="bg-accent text-[10px] text-accent-foreground">{row.original.avatar}</AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.email}</div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'plan',
    header: 'Plano / MRR',
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.plan}</div>
        <div className="text-xs text-muted-foreground">{formatCurrency(row.original.mrr)}</div>
      </div>
    ),
  },
  { accessorKey: 'segment', header: 'Segmento' },
  {
    accessorKey: 'healthScore',
    header: 'Health Score',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Progress value={row.original.healthScore} className="h-1.5 w-16" />
        <span className="text-xs font-medium">{row.original.healthScore}</span>
        <Badge variant="outline" className={getRiskBadgeClass(row.original.riskClass) + ' text-[10px]'}>
          {row.original.riskClass}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'risk90d',
    header: 'Risco 90d',
    cell: ({ row }) => <span className="text-xs font-medium">{formatRiskPercent(row.original.risk90d)}</span>,
  },
  {
    accessorKey: 'csm',
    header: 'CSM',
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <Avatar className="h-6 w-6">
          <AvatarFallback className="bg-muted text-[9px]">{row.original.csm.avatar}</AvatarFallback>
        </Avatar>
        <span className="text-xs">{row.original.csm.name}</span>
      </div>
    ),
  },
];

export default function SegmentoDetails() {
  const { segmentId } = useParams<{ segmentId: string }>();
  const navigate = useNavigate();
  const segments = useSegmentsStore();
  const [previewClient, setPreviewClient] = useState<Client | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const segment = useMemo(
    () => segments.find((item) => item.id === (segmentId || '')),
    [segmentId, segments]
  );

  if (!segment) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <div className="flex h-96 items-center justify-center text-muted-foreground">Segmento não encontrado</div>
      </div>
    );
  }

  const metrics = computeSegmentMetrics(segment);
  const drivers = getDrivers().sort((a, b) => b.impact - a.impact);
  const description = segment.description?.trim() || 'Sem descrição';

  const riskDistribution = [
    { name: 'Crítico', value: metrics.riskCounts.Crítico, fill: 'hsl(0, 84%, 50%)' },
    { name: 'Alto', value: metrics.riskCounts.Alto, fill: 'hsl(25, 95%, 50%)' },
    { name: 'Médio', value: metrics.riskCounts.Médio, fill: 'hsl(45, 93%, 47%)' },
    { name: 'Baixo', value: metrics.riskCounts.Baixo, fill: 'hsl(142, 71%, 40%)' },
  ];

  const handleEdit = (name: string, description: string, filters: SegmentFilters) => {
    updateSegment(segment.id, { name, description, filters });
    toast({ title: 'Segmento atualizado', description: `"${name}" foi salvo com sucesso.` });
  };

  const handleDelete = () => {
    deleteSegment(segment.id);
    toast({ title: 'Segmento excluído' });
    navigate('/segmentos');
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-[1400px] space-y-6 px-6 py-6">
        <TooltipProvider>
          <div>
            <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
              <Link to="/segmentos" className="hover:text-foreground">Segmentos</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <UiTooltip>
                <TooltipTrigger asChild>
                  <span className="line-clamp-1 max-w-[320px] text-foreground">{segment.name}</span>
                </TooltipTrigger>
                <TooltipContent>{segment.name}</TooltipContent>
              </UiTooltip>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <UiTooltip>
                  <TooltipTrigger asChild>
                    <h1 className="line-clamp-2 max-w-[720px] text-2xl font-semibold leading-tight">{segment.name}</h1>
                  </TooltipTrigger>
                  <TooltipContent>{segment.name}</TooltipContent>
                </UiTooltip>
                <UiTooltip>
                  <TooltipTrigger asChild>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{description}</p>
                  </TooltipTrigger>
                  <TooltipContent>{description}</TooltipContent>
                </UiTooltip>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setEditOpen(true)}>
                  <Edit className="h-4 w-4" />
                  Editar segmento
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                      Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir segmento</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir o segmento "{segment.name}"? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </TooltipProvider>

        <div className="grid grid-cols-5 gap-4">
          <Card>
            <CardContent className="pb-3 pt-4">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <AlertTriangle className="h-3.5 w-3.5" /> Clientes sob risco
              </div>
              <div className="text-xl font-bold">{metrics.riskCounts.Crítico + metrics.riskCounts.Alto}</div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <Badge variant="outline" className="risk-badge-critico text-[10px]">{metrics.riskCounts.Crítico} Crítico</Badge>
                <Badge variant="outline" className="risk-badge-alto text-[10px]">{metrics.riskCounts.Alto} Alto</Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pb-3 pt-4">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" /> MRR total
              </div>
              <div className="text-xl font-bold">{formatCurrency(metrics.totalMrr)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pb-3 pt-4">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <ShieldAlert className="h-3.5 w-3.5" /> MRR em risco
              </div>
              <div className="text-xl font-bold">{formatCurrency(metrics.mrrAtRisk)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pb-3 pt-4">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Heart className="h-3.5 w-3.5" /> Health Score médio
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{metrics.avgHealthScore}</span>
                <Progress value={metrics.avgHealthScore} className="h-1.5 flex-1" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pb-3 pt-4">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Janela
              </div>
              <div className="text-xl font-bold">90 dias</div>
              <p className="mt-1 text-[10px] text-muted-foreground">{metrics.clientCount} empresas</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Visão geral</TabsTrigger>
            <TabsTrigger value="clients">Clientes do segmento</TabsTrigger>
            <TabsTrigger value="drivers">Drivers de risco (SHAP)</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Distribuição de risco</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={riskDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <RechartsTooltip />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {riskDistribution.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Health Score médio (6 meses)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={metrics.healthHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <RechartsTooltip />
                      <Line type="monotone" dataKey="score" stroke="hsl(210, 96%, 33%)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clients" className="mt-4">
            <DataTable
              columns={clientColumns}
              data={metrics.clients}
              onRowClick={(row: Client) => setPreviewClient(row)}
            />
          </TabsContent>

          <TabsContent value="drivers" className="mt-4">
            <div className="grid grid-cols-5 gap-4">
              <div className="col-span-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Top drivers de risco (SHAP)</CardTitle>
                  </CardHeader>
                  <CardContent className="pl-4 pr-6 pb-6 pt-2">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart
                        data={drivers}
                        layout="vertical"
                        margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
                        barCategoryGap={18}
                      >
                        <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${Math.round(v * 100)}%`} />
                        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={144} />
                        <RechartsTooltip formatter={(v: number) => `${Math.round(v * 100)}%`} />
                        <Bar dataKey="impact" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} maxBarSize={22} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
              <div className="col-span-2 space-y-3">
                {drivers.slice(0, 4).map(d => (
                  <Card key={d.name}>
                    <CardContent className="pb-3 pt-4">
                      <div className="mb-1 text-sm font-medium">{d.name}</div>
                      <p className="mb-2 text-xs text-muted-foreground">{d.interpretation}</p>
                      <p className="text-xs font-medium text-primary">{d.action}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <CustomerPreviewSheet
        client={previewClient}
        open={!!previewClient}
        onOpenChange={open => !open && setPreviewClient(null)}
      />

      <SegmentBuilderSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={handleEdit}
        initialName={segment.name}
        initialDescription={segment.description}
        initialFilters={segment.filters}
        mode="edit"
      />
    </div>
  );
}
