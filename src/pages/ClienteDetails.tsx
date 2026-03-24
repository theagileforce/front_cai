import { useParams, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import { Share2, MoreHorizontal, ChevronRight } from 'lucide-react';
import { TopNav } from '@/components/shell/TopNav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { ClientSnapshotCard } from '@/components/clients/ClientSnapshotCard';
import { HealthScoreTab } from '@/components/clients/HealthScoreTab';
import { HealthScoreTrendChart } from '@/components/clients/HealthScoreTrendChart';
import {
  formatRiskPercent,
  getClientById,
  getDrivers,
  getModelRuns,
  getRiskBadgeClass,
  getRiskClass,
  getTimelineEvents,
} from '@/lib/mock-data';
import { formatDatePtBr } from '@/lib/format/datePtBr';

function formatHistoryDate(value: string) {
  return formatDatePtBr(value).replace(' às 00:00', '');
}

export default function ClienteDetails() {
  const { clientId } = useParams<{ clientId: string }>();
  const client = getClientById(clientId || '1');

  if (!client) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <div className="flex h-96 items-center justify-center text-muted-foreground">Cliente não encontrado</div>
      </div>
    );
  }

  const drivers = getDrivers();
  const timeline = getTimelineEvents(client.id);
  const modelRuns = getModelRuns(client.id);

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-[1400px] space-y-6 px-6 py-6">
        <div>
          <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
            <Link to="/clientes" className="hover:text-foreground">Clientes</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">{client.name}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">{client.name}</h1>
              <p className="text-sm text-muted-foreground">Acompanhe risco, saúde e os principais drivers de churn deste cliente.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Criar ação</Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Share2 className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>

        <ClientSnapshotCard client={client} />

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Visão geral</TabsTrigger>
            <TabsTrigger value="drivers">Drivers de risco (SHAP)</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="health">Health Score</TabsTrigger>
            <TabsTrigger value="actions">Ações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-6">
                    <HealthScoreTrendChart clientId={client.id} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Risco de churn por horizonte</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      {[
                        { label: '30 dias', value: client.risk30d },
                        { label: '60 dias', value: client.risk60d },
                        { label: '90 dias', value: client.risk90d },
                      ].map((item) => {
                        const riskClass = getRiskClass(item.value);

                        return (
                          <div key={item.label} className="rounded-lg border bg-card p-4">
                            <div className="mb-3 flex items-start justify-between gap-3">
                              <div>
                                <div className="text-sm text-muted-foreground">{item.label}</div>
                                <div className="mt-1 text-2xl font-semibold">{formatRiskPercent(item.value)}</div>
                              </div>
                              <Badge variant="outline" className={getRiskBadgeClass(riskClass)}>
                                {riskClass}
                              </Badge>
                            </div>
                            <Progress value={item.value * 100} className="h-2" />
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Resumo AI</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {client.name} apresenta risco {client.riskClass.toLowerCase()} de churn com Health Score de {client.healthScore}/100.
                      Os principais fatores incluem sinais recentes de uso, suporte e relacionamento. Recomendamos um plano coordenado do CSM {client.csm.name} com foco em ativação e recuperação do valor percebido.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Ações recomendadas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--risk-critical))]" />
                      Agendar call de ativação com o CSM
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--risk-high))]" />
                      Priorizar tickets abertos de suporte
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--risk-medium))]" />
                      Revisar plano de renovação e expansão
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="drivers" className="mt-4">
            <div className="grid grid-cols-5 gap-4">
              <div className="col-span-3">
                <Card>
                  <CardHeader><CardTitle className="text-sm font-medium">Top drivers de risco (SHAP)</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={drivers} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }} barCategoryGap={18}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(value) => `${Math.round(value * 100)}%`} />
                        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={144} />
                        <Tooltip formatter={(value: number) => `${Math.round(value * 100)}%`} />
                        <Bar dataKey="impact" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} maxBarSize={22} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
              <div className="col-span-2 space-y-3">
                {drivers.slice(0, 4).map((driver) => (
                  <Card key={driver.name}>
                    <CardContent className="pt-4 pb-3">
                      <div className="mb-1 text-sm font-medium">{driver.name}</div>
                      <p className="mb-2 text-xs text-muted-foreground">{driver.interpretation}</p>
                      <p className="text-xs font-medium text-primary">{driver.action}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4 space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">Timeline</CardTitle></CardHeader>
              <CardContent>
                  <div className="space-y-0">
                    {timeline.map((event, index) => {
                      const isActive = index === 0;
                      const isLast = index === timeline.length - 1;

                      return (
                        <div key={event.id} className="grid grid-cols-[24px_1fr] gap-4">
                          <div className="relative flex justify-center">
                            {!isLast && (
                              <span className="absolute top-4 h-[calc(100%+1rem)] w-px bg-border" />
                            )}
                            <span
                              className={[
                                'relative z-10 mt-1 h-4 w-4 rounded-full border-2 bg-background',
                                isActive ? 'border-primary bg-primary shadow-sm' : 'border-muted-foreground/30 bg-muted',
                              ].join(' ')}
                            />
                          </div>
                          <div className="pb-6">
                            <div className="font-medium leading-snug">{event.title}</div>
                            <div className="mt-1 text-sm text-muted-foreground">{formatHistoryDate(event.date)}</div>
                            <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{event.description}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">Execuções do modelo</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-xs text-muted-foreground">
                        <th className="pb-2 text-left font-medium">Data</th>
                        <th className="pb-2 text-left font-medium">Horizonte</th>
                        <th className="pb-2 text-left font-medium">Score</th>
                        <th className="pb-2 text-left font-medium">Classe</th>
                        <th className="pb-2 text-left font-medium">Health</th>
                        <th className="pb-2 text-left font-medium">Versão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modelRuns.map((run) => (
                        <tr key={run.id} className="border-b last:border-0">
                          <td className="py-2">{formatHistoryDate(run.runDate)}</td>
                          <td>{run.horizon}</td>
                          <td>{formatRiskPercent(run.riskScore)}</td>
                          <td><Badge variant="outline" className={`${getRiskBadgeClass(run.riskClass)} text-[10px]`}>{run.riskClass}</Badge></td>
                          <td>{run.healthScore}</td>
                          <td className="text-muted-foreground">{run.modelVersion}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health" className="mt-4">
            <HealthScoreTab client={client} />
          </TabsContent>

          <TabsContent value="actions" className="mt-4 space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">Playbooks & Tarefas</CardTitle></CardHeader>
              <CardContent>
                <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                  Nenhum playbook configurado. Crie um novo para este cliente.
                </div>
                <Button variant="outline" className="mt-2 w-full">Criar playbook</Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">Notas</CardTitle></CardHeader>
              <CardContent>
                <Textarea placeholder="Adicionar uma nota sobre este cliente..." className="mb-2" />
                <Button size="sm">Salvar nota</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
