import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Client, getHealthStatus } from '@/lib/mock-data';
import { HealthScoreCriteriaTable } from '@/components/clients/HealthScoreCriteriaTable';

interface HealthScoreTabProps {
  client: Client;
}

const healthBadgeClass: Record<ReturnType<typeof getHealthStatus>, string> = {
  Saudável: 'border-border bg-secondary text-secondary-foreground',
  Atenção: 'risk-badge-medio',
  Risco: 'risk-badge-alto',
};

export function HealthScoreTab({ client }: HealthScoreTabProps) {
  const healthStatus = getHealthStatus(client.healthScore);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="text-base">Health Score</CardTitle>
          <p className="text-sm text-muted-foreground">
            Pontuação que representa o estado atual da conta com base em sinais de uso, suporte e relacionamento.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Health Score atual</div>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-3xl font-semibold leading-none">{client.healthScore}</span>
                <Badge variant="outline" className={healthBadgeClass[healthStatus]}>
                  {healthStatus}
                </Badge>
              </div>
            </div>
            <div className="w-full max-w-sm space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pontuação consolidada</span>
                <span className="font-medium">{client.healthScore}/100</span>
              </div>
              <Progress value={client.healthScore} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Critérios que compõem a pontuação</CardTitle>
        </CardHeader>
        <CardContent>
          <HealthScoreCriteriaTable criteria={client.healthScoreCriteria} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-2">
          <Accordion type="single" collapsible>
            <AccordionItem value="how-it-works">
              <AccordionTrigger>Como calculamos</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Cada critério tem um peso e contribui positiva ou negativamente para a pontuação final. Quanto melhor o comportamento recente em uso, suporte e relacionamento, maior o Health Score.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
