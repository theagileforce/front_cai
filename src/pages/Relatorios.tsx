import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopNav } from '@/components/shell/TopNav';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/table/DataTable';
import { ReportGeneratorSheet } from '@/components/reports/ReportGeneratorSheet';
import {
  getReports, deleteReport,
  Report, reportTypeLabels, reportScopeLabels, reportStatusLabels,
  getReportPeriodLabel,
} from '@/lib/reports/mockReports';
import { ColumnDef } from '@tanstack/react-table';
import {
  FileText, Plus,
  MoreHorizontal, Eye, Download, Trash2,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

export default function Relatorios() {
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const reports = useMemo(() => getReports(), [refreshKey]);

  const handleCreated = (reportId: string) => {
    setRefreshKey(k => k + 1);
    navigate(`/relatorios/${reportId}`);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteReport(deleteId);
      setDeleteId(null);
      setRefreshKey(k => k + 1);
      toast({ title: 'Relatório excluído' });
    }
  };

  const handleDownload = (name: string) => {
    toast({ title: 'Download iniciado', description: `"${name}" será baixado em instantes.` });
  };

  const columns: ColumnDef<Report>[] = [
    {
      accessorKey: 'name',
      header: 'Relatório',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{reportTypeLabels[row.original.type]}</div>
        </div>
      ),
    },
    {
      accessorKey: 'scopeType',
      header: 'Escopo',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.scopeName || reportScopeLabels[row.original.scopeType]}</span>
      ),
    },
    {
      accessorKey: 'period',
      header: 'Período',
      cell: ({ row }) => (
        <span className="text-sm">{getReportPeriodLabel(row.original.period)}</span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Criado em',
      cell: ({ row }) => (
        <span className="text-sm">
          {new Date(row.original.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      accessorKey: 'createdBy',
      header: 'Criado por',
      cell: ({ row }) => <span className="text-sm">{row.original.createdBy}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const s = row.original.status;
        return (
          <Badge
            variant="outline"
            className={
              s === 'ready' ? 'risk-badge-baixo text-[10px]' :
              s === 'processing' ? 'risk-badge-medio text-[10px]' :
              'risk-badge-critico text-[10px]'
            }
          >
            {reportStatusLabels[s]}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={e => e.stopPropagation()}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/relatorios/${row.original.id}`); }}>
              <Eye className="h-4 w-4 mr-2" /> Abrir
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDownload(row.original.name); }}>
              <Download className="h-4 w-4 mr-2" /> Baixar
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={(e) => { e.stopPropagation(); setDeleteId(row.original.id); }}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const hasReports = reports.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="px-6 py-6 max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Relatórios</h1>
            <p className="text-sm text-muted-foreground">Gere relatórios de retenção e acompanhe o histórico de downloads.</p>
          </div>
          <Button className="gap-1.5" onClick={() => setSheetOpen(true)}>
            <Plus className="h-4 w-4" /> Gerar relatório
          </Button>
        </div>

        {hasReports ? (
          <>
            {/* Search */}
            <div className="flex items-center gap-3">
              <Input
                placeholder="Buscar relatório…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="max-w-xs h-9"
              />
            </div>

            {/* Table */}
            <DataTable
              columns={columns}
              data={reports}
              globalFilter={search}
              onRowClick={(row: Report) => navigate(`/relatorios/${row.id}`)}
            />
          </>
        ) : (
          <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card shadow-sm">
            <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <p className="font-medium mb-1">Nenhum relatório ainda</p>
            <p className="text-sm text-muted-foreground mb-4 max-w-sm text-center">
              Gere relatórios para acompanhar risco de churn e compartilhar com a liderança.
            </p>
            <Button onClick={() => setSheetOpen(true)} className="gap-1.5">
              <Plus className="h-4 w-4" /> Gerar relatório
            </Button>
          </div>
        )}
      </main>

      <ReportGeneratorSheet open={sheetOpen} onOpenChange={setSheetOpen} onCreated={handleCreated} />

      <AlertDialog open={!!deleteId} onOpenChange={v => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir relatório</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este relatório? Esta ação não pode ser desfeita.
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
