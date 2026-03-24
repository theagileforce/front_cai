import { useMemo, useState } from 'react';
import { TopNav } from '@/components/shell/TopNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SegmentCard } from '@/components/segments/SegmentCard';
import { SegmentBuilderSheet } from '@/components/segments/SegmentBuilderSheet';
import {
  addSegment, getSuggestedSegments, computeSegmentMetrics,
  SuggestedSegment
} from '@/lib/segments/mockSegments';
import { SegmentFilters } from '@/lib/segments/filters';
import { formatCurrency } from '@/lib/mock-data';
import { Plus, Search, Layers, Lightbulb, Sparkles } from 'lucide-react';
import { useSegmentsStore } from '@/hooks/use-segments-store';

type SortOption = 'mrr_risk_desc' | 'clients_desc' | 'critical_desc';

export default function Segmentos() {
  const segments = useSegmentsStore();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('mrr_risk_desc');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [prefillData, setPrefillData] = useState<{ name: string; description: string; filters: SegmentFilters } | null>(null);

  const suggestions = useMemo(() => getSuggestedSegments(), []);

  const filteredSegments = useMemo(() => {
    const result = segments.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );

    result.sort((a, b) => {
      const ma = computeSegmentMetrics(a);
      const mb = computeSegmentMetrics(b);
      if (sort === 'mrr_risk_desc') return mb.mrrAtRisk - ma.mrrAtRisk;
      if (sort === 'clients_desc') return mb.clientCount - ma.clientCount;
      if (sort === 'critical_desc') return mb.riskCounts.Crítico - ma.riskCounts.Crítico;
      return 0;
    });

    return result;
  }, [segments, search, sort]);

  const handleSave = (name: string, description: string, filters: SegmentFilters) => {
    addSegment({ name, description, filters });
    setPrefillData(null);
  };

  const handleApplySuggestion = (sug: SuggestedSegment) => {
    setPrefillData({ name: sug.name, description: sug.description, filters: sug.filters });
    setBuilderOpen(true);
  };

  const openCreate = () => {
    setPrefillData(null);
    setBuilderOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-[1400px] space-y-6 px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Segmentos</h1>
            <p className="text-sm text-muted-foreground">Agrupe clientes por perfil e comportamento para ações direcionadas.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowSuggestions(!showSuggestions)}>
              <Lightbulb className="h-4 w-4" />
              {showSuggestions ? 'Ocultar sugestões' : 'Sugestões'}
            </Button>
            <Button size="sm" className="gap-1.5" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Criar segmento
            </Button>
          </div>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Sugestões de segmentos</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {suggestions.map(sug => (
                <Card key={sug.id} className="rounded-2xl border-dashed border-border/80 bg-card shadow-sm">
                  <CardContent className="px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-medium">{sug.name}</h4>
                        <p className="mt-0.5 text-xs text-muted-foreground">{sug.reason}</p>
                        <div className="mt-2 flex gap-3 text-xs">
                          <span><span className="text-muted-foreground">Empresas:</span> <span className="font-medium">{sug.metrics.clientCount}</span></span>
                          <span><span className="text-muted-foreground">MRR risco:</span> <span className="font-medium">{formatCurrency(sug.metrics.mrrAtRisk)}</span></span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="shrink-0 text-xs" onClick={() => handleApplySuggestion(sug)}>
                        Aplicar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {segments.length > 0 && (
          <div className="flex items-center justify-between gap-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar segmento…"
                className="h-8 w-64 pl-8 text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
              <SelectTrigger className="h-8 w-48 text-xs">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mrr_risk_desc">MRR em risco (maior)</SelectItem>
                <SelectItem value="clients_desc">Nº empresas (maior)</SelectItem>
                <SelectItem value="critical_desc">Críticos (maior)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {filteredSegments.length > 0 ? (
          <div className="space-y-3">
            {filteredSegments.map(seg => (
              <SegmentCard key={seg.id} segment={seg} />
            ))}
          </div>
        ) : segments.length === 0 ? (
          <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card shadow-sm">
            <Layers className="mb-4 h-12 w-12 text-muted-foreground/40" />
            <h3 className="mb-1 font-medium">Nenhum segmento ainda</h3>
            <p className="mb-4 text-sm text-muted-foreground">Crie segmentos para agrupar clientes e priorizar ações por risco e receita.</p>
            <Button onClick={openCreate}>Criar segmento</Button>
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card shadow-sm">
            <p className="text-sm text-muted-foreground">Nenhum segmento encontrado para "{search}".</p>
          </div>
        )}
      </main>

      <SegmentBuilderSheet
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        onSave={handleSave}
        initialName={prefillData?.name}
        initialDescription={prefillData?.description}
        initialFilters={prefillData?.filters}
      />
    </div>
  );
}
