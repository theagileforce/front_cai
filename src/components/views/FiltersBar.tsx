import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import { ViewFilters, PeriodPreset } from '@/lib/views/mockViews';
import { RiskClass } from '@/lib/mock-data';

const periodLabels: Record<PeriodPreset, string> = {
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  '180d': 'Últimos 180 dias',
  'custom': 'Personalizado',
};

const riskOptions: RiskClass[] = ['Crítico', 'Alto', 'Médio', 'Baixo'];
const planOptions = ['Starter', 'Growth', 'Enterprise'];

interface AnalysisScopeOption {
  value: string;
  label: string;
}

interface FiltersBarProps {
  filters: ViewFilters;
  defaultFilters: ViewFilters;
  onChange: (filters: ViewFilters) => void;
  onReset: () => void;
  showPlanFilter?: boolean;
  analysisScopeOptions?: AnalysisScopeOption[];
  analysisScopeValue?: string;
  onAnalysisScopeChange?: (value: string) => void;
  analysisScopeHelperText?: string;
  activeSegmentHref?: string;
}

function MultiChipSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (val: string[]) => void;
}) {
  const toggle = (val: string) => {
    onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);
  };

  return (
    <div className="flex items-center gap-1.5">
      <span className="whitespace-nowrap text-xs text-muted-foreground">{label}:</span>
      <div className="flex flex-wrap gap-1">
        {options.map(opt => {
          const isSelected = selected.includes(opt);

          return (
            <Badge
              key={opt}
              variant={isSelected ? 'default' : 'outline'}
              className="cursor-pointer px-2 py-0.5 text-[10px] font-normal"
              onClick={() => toggle(opt)}
            >
              {opt}
              {isSelected && <X className="ml-1 h-3 w-3" />}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}

export function FiltersBar({
  filters,
  defaultFilters,
  onChange,
  onReset,
  showPlanFilter = true,
  analysisScopeOptions = [],
  analysisScopeValue = 'global',
  onAnalysisScopeChange,
  analysisScopeHelperText,
  activeSegmentHref,
}: FiltersBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        {onAnalysisScopeChange && analysisScopeOptions.length > 0 && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="whitespace-nowrap text-xs text-muted-foreground">Escopo da análise:</span>
              <Select value={analysisScopeValue} onValueChange={onAnalysisScopeChange}>
                <SelectTrigger className="h-8 w-[240px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {analysisScopeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {activeSegmentHref && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="px-2 py-0.5 text-[10px] font-normal">
                  Segmento ativo
                </Badge>
                <Link to={activeSegmentHref} className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                  Ver detalhes
                </Link>
              </div>
            )}

            <div className="h-5 w-px bg-border" />
          </>
        )}

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Período:</span>
          <Select
            value={filters.periodPreset}
            onValueChange={(v) => onChange({ ...filters, periodPreset: v as PeriodPreset })}
          >
            <SelectTrigger className="h-8 w-[160px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(periodLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <MultiChipSelect
          label="Risco"
          options={riskOptions}
          selected={filters.riskClasses}
          onChange={(riskClasses) => onChange({ ...filters, riskClasses: riskClasses as RiskClass[] })}
        />

        {showPlanFilter && (
          <MultiChipSelect
            label="Plano"
            options={planOptions}
            selected={filters.plans}
            onChange={(plans) => onChange({ ...filters, plans })}
          />
        )}

        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={onReset}>
          Limpar filtros
        </Button>
      </div>

      {analysisScopeHelperText && (
        <p className="text-[11px] leading-relaxed text-muted-foreground">{analysisScopeHelperText}</p>
      )}
    </div>
  );
}
