import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { X } from 'lucide-react';
import { ViewFilters } from '@/lib/views/mockViews';
import { getSegments } from '@/lib/segments/mockSegments';

const customerSegmentOptions = ['SMB', 'Mid-Market', 'Enterprise'];
const csmOptions = ['Ana Ferreira', 'Carlos Mendes', 'Beatriz Lima', 'Diego Santos'];

interface MoreFiltersSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ViewFilters;
  onChange: (filters: ViewFilters) => void;
}

function ChipMultiSelect({ options, selected, onChange }: { options: string[]; selected: string[]; onChange: (v: string[]) => void }) {
  const toggle = (val: string) => {
    onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);
  };
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map(opt => (
        <Badge
          key={opt}
          variant={selected.includes(opt) ? 'default' : 'outline'}
          className="cursor-pointer text-xs px-2.5 py-1 font-normal hover:bg-primary/10"
          onClick={() => toggle(opt)}
        >
          {opt}
          {selected.includes(opt) && <X className="h-3 w-3 ml-1" />}
        </Badge>
      ))}
    </div>
  );
}

export function MoreFiltersSheet({ open, onOpenChange, filters, onChange }: MoreFiltersSheetProps) {
  const segments = getSegments();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:max-w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Mais filtros</SheetTitle>
          <SheetDescription>Configure filtros adicionais para refinar a análise.</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Segments */}
          <div className="space-y-2">
            <Label>Segmentos</Label>
            <ChipMultiSelect
              options={segments.map(s => s.name)}
              selected={filters.segmentIds}
              onChange={(segmentIds) => onChange({ ...filters, segmentIds })}
            />
            {segments.length === 0 && (
              <p className="text-xs text-muted-foreground">Nenhum segmento criado.</p>
            )}
          </div>

          <Separator />

          {/* Customer Segment */}
          <div className="space-y-2">
            <Label>Segmento de cliente</Label>
            <ChipMultiSelect
              options={customerSegmentOptions}
              selected={filters.customerSegments}
              onChange={(customerSegments) => onChange({ ...filters, customerSegments })}
            />
          </div>

          <Separator />

          {/* MRR Range */}
          <div className="space-y-2">
            <Label>Faixa de MRR</Label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="Mín"
                className="h-9"
                value={filters.mrrRange?.min ?? ''}
                onChange={(e) => onChange({
                  ...filters,
                  mrrRange: { ...filters.mrrRange, min: e.target.value ? Number(e.target.value) : undefined },
                })}
              />
              <span className="text-muted-foreground text-sm">—</span>
              <Input
                type="number"
                placeholder="Máx"
                className="h-9"
                value={filters.mrrRange?.max ?? ''}
                onChange={(e) => onChange({
                  ...filters,
                  mrrRange: { ...filters.mrrRange, max: e.target.value ? Number(e.target.value) : undefined },
                })}
              />
            </div>
          </div>

          <Separator />

          {/* CSM */}
          <div className="space-y-2">
            <Label>CSM responsável</Label>
            <ChipMultiSelect
              options={csmOptions}
              selected={filters.csmIds}
              onChange={(csmIds) => onChange({ ...filters, csmIds })}
            />
          </div>
        </div>

        <div className="mt-8">
          <Button className="w-full" onClick={() => onOpenChange(false)}>Aplicar filtros</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
