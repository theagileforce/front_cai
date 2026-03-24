import { useState, useMemo, useEffect, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { filterFields, filterGroups, SegmentFilters, SegmentFilter, applyFilters, FilterFieldDef } from '@/lib/segments/filters';
import { mockClients, formatCurrency } from '@/lib/mock-data';
import { ChevronDown, X, Info, Calendar } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface SegmentBuilderSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, description: string, filters: SegmentFilters) => void;
  initialName?: string;
  initialDescription?: string;
  initialFilters?: SegmentFilters;
  mode?: 'create' | 'edit';
}

const hiddenFilterKeys = new Set(['active_days_30d', 'current_plan_name', 'customer_segment', 'industry_segment']);

export function SegmentBuilderSheet({
  open, onOpenChange, onSave,
  initialName = '', initialDescription = '', initialFilters = {},
  mode = 'create',
}: SegmentBuilderSheetProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [filters, setFilters] = useState<SegmentFilters>(initialFilters);

  // Only reset form when the sheet opens (not on every render)
  const prevOpenRef = useRef(false);
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setName(initialName);
      setDescription(initialDescription);
      setFilters({ ...initialFilters });
    }
    prevOpenRef.current = open;
  }, [open, initialName, initialDescription, initialFilters]);

  const preview = useMemo(() => {
    const matched = applyFilters(mockClients, filters);
    const totalMrr = matched.reduce((s, c) => s + c.mrr, 0);
    const mrrAtRisk = matched
      .filter(c => c.riskClass === 'Crítico' || c.riskClass === 'Alto' || c.risk90d >= 0.7)
      .reduce((s, c) => s + c.mrr, 0);
    return { count: matched.length, totalMrr, mrrAtRisk };
  }, [filters]);

  const [previewPulse, setPreviewPulse] = useState(false);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setPreviewPulse(true);
    const t = setTimeout(() => setPreviewPulse(false), 600);
    return () => clearTimeout(t);
  }, [preview.count, preview.totalMrr, preview.mrrAtRisk]);

  const updateFilter = (key: string, filter: SegmentFilter) => {
    setFilters(prev => ({ ...prev, [key]: filter }));
  };

  const removeFilter = (key: string) => {
    setFilters(prev => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const clearAll = () => setFilters({});

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name, description, filters);
    onOpenChange(false);
  };

  const groupedFields = useMemo(() => {
    const groups: Record<string, FilterFieldDef[]> = {};
    filterFields
      .filter((field) => !hiddenFilterKeys.has(field.key))
      .forEach((field) => {
        if (!groups[field.group]) groups[field.group] = [];
        groups[field.group].push(field);
      });
    return groups;
  }, []);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[520px] sm:w-[560px] p-0 flex flex-col">
        <div className="px-6 pt-6 pb-4">
          <SheetHeader>
            <SheetTitle>{mode === 'edit' ? 'Editar segmento' : 'Criar segmento'}</SheetTitle>
          </SheetHeader>
          <p className="text-xs text-muted-foreground mt-1">Escolha filtros para definir quem entra no segmento.</p>
        </div>

        <ScrollArea className="flex-1 px-6">
          <div className="space-y-4 pb-4">
            {/* Name + Description */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="seg-name" className="text-xs">Nome do segmento *</Label>
                <Input id="seg-name" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Enterprise em risco" className="mt-1 box-border border-input focus-visible:border-ring focus-visible:ring-0 focus-visible:ring-offset-0" />
              </div>
              <div>
                <Label htmlFor="seg-desc" className="text-xs">Descrição</Label>
                <Textarea id="seg-desc" value={description} onChange={e => setDescription(e.target.value)} placeholder="Descrição opcional..." className="mt-1 min-h-[60px] box-border border-input focus-visible:border-ring focus-visible:ring-0 focus-visible:ring-offset-0" />
              </div>
            </div>

            <Separator />

            {/* Filter groups */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Filtros</span>
                {Object.keys(filters).length > 0 && (
                  <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground" onClick={clearAll}>
                    Limpar filtros
                  </Button>
                )}
              </div>

              {Object.entries(groupedFields).map(([groupKey, fields]) => (
                <Collapsible key={groupKey} defaultOpen className="rounded-2xl border border-border/80 bg-card shadow-sm">
                  <CollapsibleTrigger className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50 [&[data-state=open]>svg]:rotate-180">
                    {filterGroups[groupKey]}
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="space-y-3 px-3 pb-3 pt-1 border-t">
                      {fields.map(field => (
                        <FilterRow
                          key={field.key}
                          field={field}
                          value={filters[field.key]}
                          onChange={f => updateFilter(field.key, f)}
                          onRemove={() => removeFilter(field.key)}
                        />
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          </div>
        </ScrollArea>

        <div className="border-t px-6 py-4">
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button size="sm" onClick={handleSave} disabled={!name.trim()}>
              {mode === 'edit' ? 'Salvar alterações' : 'Salvar segmento'}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// --- Individual filter row ---
function FilterRow({ field, value, onChange, onRemove }: {
  field: FilterFieldDef;
  value?: SegmentFilter;
  onChange: (f: SegmentFilter) => void;
  onRemove: () => void;
}) {
  if (field.type === 'select') {
    const selected = value?.type === 'select' ? value.values : [];
    const options = field.options || [];

    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label className="text-xs">{field.label}</Label>
          {selected.length > 0 && (
            <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={onRemove}>
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {options.map(opt => {
            const isChecked = selected.includes(opt);
            return (
              <label key={opt} className="flex items-center gap-1 cursor-pointer">
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={(checked) => {
                    const newValues = checked
                      ? [...selected, opt]
                      : selected.filter(v => v !== opt);
                    onChange({ type: 'select', field: field.key, values: newValues });
                  }}
                  className="h-3.5 w-3.5"
                />
                <span className="text-xs">{opt}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (field.type === 'numeric_range') {
    const min = value?.type === 'numeric_range' ? value.min : undefined;
    const max = value?.type === 'numeric_range' ? value.max : undefined;
    const fieldMin = field.min ?? 0;
    const fieldMax = field.max ?? 100;
    const step = fieldMax <= 1 ? 0.01 : 1;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs">{field.label}</Label>
          {(min !== undefined || max !== undefined) && (
            <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={onRemove}>
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            className="h-7 text-xs w-20"
            value={min ?? ''}
            step={step}
            onChange={e => {
              const v = e.target.value === '' ? undefined : Number(e.target.value);
              onChange({ type: 'numeric_range', field: field.key, min: v, max });
            }}
          />
          <span className="text-xs text-muted-foreground">até</span>
          <Input
            type="number"
            placeholder="Max"
            className="h-7 text-xs w-20"
            value={max ?? ''}
            step={step}
            onChange={e => {
              const v = e.target.value === '' ? undefined : Number(e.target.value);
              onChange({ type: 'numeric_range', field: field.key, min, max: v });
            }}
          />
        </div>
      </div>
    );
  }

  if (field.type === 'date_range') {
    const from = value?.type === 'date_range' ? value.from : undefined;
    const to = value?.type === 'date_range' ? value.to : undefined;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs">{field.label}</Label>
          {(from || to) && (
            <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={onRemove}>
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <DatePickerSmall
            value={from}
            onChange={v => onChange({ type: 'date_range', field: field.key, from: v, to })}
            placeholder="De"
          />
          <span className="text-xs text-muted-foreground">até</span>
          <DatePickerSmall
            value={to}
            onChange={v => onChange({ type: 'date_range', field: field.key, from, to: v })}
            placeholder="Até"
          />
        </div>
      </div>
    );
  }

  return null;
}

function DatePickerSmall({ value, onChange, placeholder }: { value?: string; onChange: (v?: string) => void; placeholder: string }) {
  const date = value ? new Date(value) : undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("h-7 text-xs w-28 justify-start", !date && "text-muted-foreground")}>
          <Calendar className="h-3 w-3 mr-1" />
          {date ? format(date, 'dd/MM/yyyy') : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <CalendarComponent
          mode="single"
          selected={date}
          onSelect={d => onChange(d ? format(d, 'yyyy-MM-dd') : undefined)}
          className={cn("p-3 pointer-events-auto")}
        />
      </PopoverContent>
    </Popover>
  );
}
