import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, RefreshCcw } from 'lucide-react';
import { AgentInsight } from '@/lib/metrics/insights';

interface AgentInsightsPanelProps {
  insights: AgentInsight[];
  onRefresh: () => void;
}

export function AgentInsightsPanel({ insights, onRefresh }: AgentInsightsPanelProps) {
  return (
    <Card className="rounded-2xl border-border/80 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium">Insights do agente</CardTitle>
        <Button variant="ghost" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={onRefresh}>
          <RefreshCcw className="h-3.5 w-3.5" />
          Atualizar insights
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => (
          <Card key={insight.id} className="rounded-2xl border-border/80 bg-card shadow-none">
            <CardContent className="space-y-2 p-4">
              <Badge variant={insight.tone === 'Atenção' ? 'destructive' : insight.tone === 'Oportunidade' ? 'secondary' : 'outline'}>
                {insight.tone}
              </Badge>
              <div>
                <h3 className="text-sm font-semibold">{insight.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{insight.description}</p>
              </div>
              {insight.cta && (
                <Button asChild variant="link" className="h-auto px-0 text-sm">
                  <Link to={insight.cta.href}>
                    {insight.cta.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
