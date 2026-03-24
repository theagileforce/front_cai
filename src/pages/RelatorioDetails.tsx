import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { TopNav } from '@/components/shell/TopNav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { DataTable } from '@/components/table/DataTable';
import {
  getReportById, deleteReport, reportTypeLabels, reportScopeLabels,
  reportFormatLabels, reportStatusLabels, getReportPeriodLabel, Report,
} from '@/lib/reports/mockReports';
import { formatCurrency, formatRiskPercent, getRiskBadgeClass, RiskClass } from '@/lib/mock-data';
import { ColumnDef } from '@tanstack/react-table';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Cell,
} from 'recharts';
import {
  ChevronRight, Download, Trash2, AlertTriangle, DollarSign,
  ShieldAlert, FileText, Calendar, User, Layers, Clock,
} from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

const clientColumns: ColumnDef<{ id: string; name: string; mrr: number; riskClass: RiskClass; risk90d: number }>[] = [
  {
    accessorKey: 'name',
    header: 'Cliente',
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: 'mrr',
    header: 'MRR',
    cell: ({ row }) => <span className="text-sm">{formatCurrency(row.original.mrr)}</span>,
  },
  {
    accessorKey: 'riskClass',
    header: 'Risco',
    cell: ({ row }) => (
      <Badge variant="outline" className={getRiskBadgeClass(row.original.riskClass) + ' text-[10px]'}>
        {row.original.riskClass}
      </Badge>
    ),
  },
  {
    accessorKey: 'risk90d',
    header: 'Risco 90d',
    cell: ({ row }) => <span className="text-sm">{formatRiskPercent(row.original.risk90d)}</span>,
  },
];

export default function RelatorioDetails() {
  const { reportId } = useParams<{ reportId: string }>();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const report = getReportById(reportId || '');

  if (!report) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <div className="flex items-center justify-center h-96 text-muted-foreground">Relatório não encontrado</div>
      </div>
    );
  }

  const { summary } = report;

  const handleDelete = () => {
    deleteReport(report.id);
    toast({ title: 'Relatório excluído' });
    navigate('/relatorios');
  };

  const handleDownload = () => {
    toast({ title: 'Download iniciado', description: `"${report.name}" será baixado em instantes.` });
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="px-6 py-6 max-w-[1400px] mx-auto space-y-6">
        {/* Breadcrumb + Header */}
        <div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
            <Link to="/relatorios" className="hover:text-foreground">Relatórios</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">{report.name}</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">{report.name}</h1>
              <p className="text-sm text-muted-foreground">
                Gerado com base em {report.scopeName || reportScopeLabels[report.scopeType]} — {getReportPeriodLabel(report.period)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="gap-1.5" onClick={handleDownload}>
                <Download className="h-4 w-4" /> Baixar
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" /> Excluir
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Visão geral</TabsTrigger>
            <TabsTrigger value="preview">Prévia</TabsTrigger>
            <TabsTrigger value="data">Dados</TabsTrigger>
          </TabsList>

          {/* Visão geral */}
          <TabsContent value="overview" className="mt-4 space-y-4">
            {/* Metadata */}
            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="grid grid-cols-4 gap-y-3 gap-x-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Tipo</span>
                  </div>
                  <span className="font-medium">{reportTypeLabels[report.type]}</span>
                  <div className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Formato</span>
                  </div>
                  <span className="font-medium">{reportFormatLabels[report.format]}</span>

                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Escopo</span>
                  </div>
                  <span className="font-medium">{report.scopeName || reportScopeLabels[report.scopeType]}</span>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Status</span>
                  </div>
                  <Badge variant="outline" className={
                    report.status === 'ready' ? 'risk-badge-baixo text-[10px]' :
                    report.status === 'processing' ? 'risk-badge-medio text-[10px]' :
                    'risk-badge-critico text-[10px]'
                  }>
                    {reportStatusLabels[report.status]}
                  </Badge>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Período</span>
                  </div>
                  <span className="font-medium">{getReportPeriodLabel(report.period)}</span>
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Criado por</span>
                  </div>
                  <span className="font-medium">{report.createdBy}</span>
                </div>
              </CardContent>
            </Card>

            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Clientes críticos
                  </div>
                  <div className="text-xl font-bold">{summary.criticalCount}</div>
                  <div className="flex gap-1 mt-1.5">
                    <Badge variant="outline" className="risk-badge-critico text-[10px]">{summary.criticalCount} Crítico</Badge>
                    <Badge variant="outline" className="risk-badge-alto text-[10px]">{summary.highCount} Alto</Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                    <DollarSign className="h-3.5 w-3.5" /> MRR em risco
                  </div>
                  <div className="text-xl font-bold">{formatCurrency(summary.mrrAtRisk)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                    <DollarSign className="h-3.5 w-3.5" /> MRR total
                  </div>
                  <div className="text-xl font-bold">{formatCurrency(summary.totalMrr)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                    <FileText className="h-3.5 w-3.5" /> Total de clientes
                  </div>
                  <div className="text-xl font-bold">{summary.clientsCount}</div>
                </CardContent>
              </Card>
            </div>

            {/* Risk distribution chart */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Distribuição de risco</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={summary.riskDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {summary.riskDistribution.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Drivers de risco (SHAP)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={summary.topDrivers} layout="vertical" margin={{ left: 100 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                      <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${Math.round(v * 100)}%`} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={100} />
                      <Tooltip formatter={(v: number) => `${Math.round(v * 100)}%`} />
                      <Bar dataKey="impact" fill="hsl(210, 96%, 33%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Top clients table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Top clientes em risco</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable columns={clientColumns} data={summary.topClients} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prévia */}
          <TabsContent value="preview" className="mt-4 space-y-4">
            {report.status === 'processing' ? (
              <Card>
                <CardContent className="pt-6 pb-6 space-y-4">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            ) : (
              <>
                {/* PDF-like cover */}
                <Card className="border-2">
                  <CardContent className="pt-12 pb-12 text-center space-y-3">
                    <FileText className="h-10 w-10 mx-auto text-primary" />
                    <h2 className="text-xl font-bold">{report.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {new Date(report.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Escopo: {report.scopeName || reportScopeLabels[report.scopeType]} · Período: {getReportPeriodLabel(report.period)}
                    </p>
                    <Separator className="my-4" />
                    <div className="grid grid-cols-3 gap-4 max-w-md mx-auto text-sm">
                      <div>
                        <div className="text-muted-foreground text-xs">Clientes</div>
                        <div className="font-bold text-lg">{summary.clientsCount}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-xs">MRR em risco</div>
                        <div className="font-bold text-lg">{formatCurrency(summary.mrrAtRisk)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-xs">Críticos</div>
                        <div className="font-bold text-lg">{summary.criticalCount}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Sample section cards */}
                <Card>
                  <CardHeader><CardTitle className="text-sm font-medium">Resumo executivo</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      No período analisado, a base conta com <strong>{summary.clientsCount}</strong> clientes ativos,
                      totalizando <strong>{formatCurrency(summary.totalMrr)}</strong> em MRR.
                      Foram identificados <strong>{summary.criticalCount + summary.highCount}</strong> clientes com risco elevado
                      (Crítico ou Alto), representando <strong>{formatCurrency(summary.mrrAtRisk)}</strong> em MRR sob risco de churn.
                    </p>
                  </CardContent>
                </Card>

                <p className="text-xs text-muted-foreground text-center italic">
                  Prévia visual — o download gera o arquivo no formato selecionado.
                </p>
              </>
            )}
          </TabsContent>

          {/* Dados */}
          <TabsContent value="data" className="mt-4 space-y-4">
            {report.format === 'csv' ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Prévia dos dados (primeiros registros)</CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable columns={clientColumns} data={summary.topClients} />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Dados estruturados</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-64">
                    {JSON.stringify({
                      reportId: report.id,
                      type: report.type,
                      clientsCount: summary.clientsCount,
                      mrrAtRisk: summary.mrrAtRisk,
                      criticalCount: summary.criticalCount,
                      highCount: summary.highCount,
                      topClients: summary.topClients.map(c => ({ name: c.name, risk90d: c.risk90d })),
                    }, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir relatório</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir "{report.name}"? Esta ação não pode ser desfeita.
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
  );
}
