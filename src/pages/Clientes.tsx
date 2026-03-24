import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { TopNav } from '@/components/shell/TopNav';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DataTable } from '@/components/table/DataTable';
import { CustomerPreviewSheet } from '@/components/clients/CustomerPreviewSheet';
import { Client, formatCurrency, formatRiskPercent, getRiskBadgeClass, mockClients } from '@/lib/mock-data';


const riskTabs = [
  { label: 'Todos', value: 'all' },
  { label: 'Crítico', value: 'Crítico' },
  { label: 'Alto', value: 'Alto' },
  { label: 'Médio', value: 'Médio' },
  { label: 'Baixo', value: 'Baixo' },
];

const columns: ColumnDef<Client>[] = [
  {
    accessorKey: 'name',
    header: 'Cliente',
    cell: ({ row }) => (
      <div className="flex min-w-[220px] items-center gap-3 pr-4">
        <Avatar className="h-7 w-7">
          <AvatarFallback className="bg-accent text-[10px] text-accent-foreground">{row.original.avatar}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="truncate font-medium">{row.original.name}</div>
          <div className="truncate text-xs text-muted-foreground">{row.original.email}</div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'plan',
    header: 'Plano / MRR',
    cell: ({ row }) => (
      <div className="min-w-[120px] pr-4">
        <div className="font-medium">{row.original.plan}</div>
        <div className="text-xs text-muted-foreground">{formatCurrency(row.original.mrr)}</div>
      </div>
    ),
  },
  {
    accessorKey: 'healthScore',
    header: 'Health Score',
    cell: ({ row }) => (
      <div className="flex min-w-[170px] items-center gap-2 pr-4">
        <Progress value={row.original.healthScore} className="h-1.5 w-16" />
        <span className="w-8 text-xs font-medium">{row.original.healthScore}</span>
        <Badge variant="outline" className={`${getRiskBadgeClass(row.original.riskClass)} text-[10px]`}>
          {row.original.riskClass}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'risk30d',
    header: 'Risco de churn',
    cell: ({ row }) => (
      <div className="flex min-w-[220px] flex-wrap gap-1.5 pr-4">
        <Badge variant="outline" className="text-[10px]">30d: {formatRiskPercent(row.original.risk30d)}</Badge>
        <Badge variant="outline" className="text-[10px]">60d: {formatRiskPercent(row.original.risk60d)}</Badge>
        <Badge variant="outline" className="text-[10px]">90d: {formatRiskPercent(row.original.risk90d)}</Badge>
      </div>
    ),
  },
  {
    accessorKey: 'csm',
    header: 'CSM',
    cell: ({ row }) => (
      <div className="flex min-w-[110px] items-center gap-1.5">
        <Avatar className="h-6 w-6">
          <AvatarFallback className="bg-muted text-[9px]">{row.original.csm.avatar}</AvatarFallback>
        </Avatar>
        <span className="text-xs">{row.original.csm.name}</span>
      </div>
    ),
  },
];

export default function Clientes() {
  const [riskFilter, setRiskFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [previewClient, setPreviewClient] = useState<Client | null>(null);

  const filteredClients = mockClients.filter((client) => {
    if (riskFilter !== 'all' && client.riskClass !== riskFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-[1400px] space-y-6 px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Clientes</h1>
            <p className="text-sm text-muted-foreground">Priorize contas por risco e acompanhe a saúde da sua base.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente por nome…"
              className="h-8 w-64 pl-8 text-sm"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <Tabs value={riskFilter} onValueChange={setRiskFilter}>
            <TabsList>
              {riskTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <DataTable columns={columns} data={filteredClients} onRowClick={(row: Client) => setPreviewClient(row)} globalFilter={search} />
      </main>
      <CustomerPreviewSheet client={previewClient} open={!!previewClient} onOpenChange={(open) => !open && setPreviewClient(null)} />
    </div>
  );
}
