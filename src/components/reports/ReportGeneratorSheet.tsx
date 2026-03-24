import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import {
  ReportType, ReportScope, ReportFormat, ReportSection,
  reportTypeLabels, reportScopeLabels, reportFormatLabels, allSections,
  ReportPeriod, addReport, updateReportStatus,
} from '@/lib/reports/mockReports';
import { mockClients } from '@/lib/mock-data';
import { getSegments } from '@/lib/segments/mockSegments';
import { toast } from '@/hooks/use-toast';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (reportId: string) => void;
}

export function ReportGeneratorSheet({ open, onOpenChange, onCreated }: Props) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [type, setType] = useState<ReportType>('executive_churn');
  const [scopeType, setScopeType] = useState<ReportScope>('base');
  const [scopeId, setScopeId] = useState('');
  const [periodPreset, setPeriodPreset] = useState<'last_90d' | 'last_30d' | 'custom'>('last_90d');
  const [sections, setSections] = useState<ReportSection[]>([...allSections]);
  const [format, setFormat] = useState<ReportFormat>('pdf');
  const [generating, setGenerating] = useState(false);

  const segments = getSegments();
  const clients = mockClients;

  const scopeName =
    scopeType === 'segment' ? segments.find(s => s.id === scopeId)?.name :
    scopeType === 'client' ? clients.find(c => c.id === scopeId)?.name :
    'Base inteira';

  const periodLabels: Record<string, string> = {
    last_90d: 'Últimos 90 dias',
    last_30d: 'Últimos 30 dias',
    custom: 'Personalizado',
  };

  const toggleSection = (section: ReportSection) => {
    setSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const reset = () => {
    setStep(1);
    setName('');
    setType('executive_churn');
    setScopeType('base');
    setScopeId('');
    setPeriodPreset('last_90d');
    setSections([...allSections]);
    setFormat('pdf');
    setGenerating(false);
  };

  const handleGenerate = () => {
    setGenerating(true);
    const period: ReportPeriod = { preset: periodPreset };

    const report = addReport({
      name,
      type,
      scopeType,
      scopeId: scopeType !== 'base' ? scopeId : undefined,
      scopeName: scopeName || undefined,
      period,
      sections,
      format,
      createdBy: 'João Vitor',
      status: 'processing',
    });

    setTimeout(() => {
      updateReportStatus(report.id, 'ready');
      setGenerating(false);
      toast({ title: 'Relatório gerado com sucesso.' });
      onOpenChange(false);
      reset();
      onCreated(report.id);
    }, 1500);
  };

  const canAdvance = () => {
    if (step === 1) return name.trim().length > 0 && (scopeType === 'base' || scopeId);
    if (step === 2) return sections.length > 0;
    return true;
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <SheetContent className="w-[480px] sm:max-w-[480px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Gerar relatório
          </SheetTitle>
          <div className="flex items-center gap-2 mt-2">
            {[1, 2, 3].map(s => (
              <div key={s} className={`h-1.5 flex-1 rounded-full transition-colors ${s <= step ? 'bg-primary' : 'bg-muted'}`} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Passo {step} de 3 — {step === 1 ? 'Tipo e escopo' : step === 2 ? 'Período e conteúdo' : 'Revisão'}
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="report-name">Nome do relatório *</Label>
                <Input
                  id="report-name"
                  placeholder="Relatório executivo — Fevereiro"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Tipo do relatório</Label>
                <Select value={type} onValueChange={v => setType(v as ReportType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(reportTypeLabels) as [ReportType, string][]).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Escopo</Label>
                <RadioGroup value={scopeType} onValueChange={v => { setScopeType(v as ReportScope); setScopeId(''); }}>
                  {(Object.entries(reportScopeLabels) as [ReportScope, string][]).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2">
                      <RadioGroupItem value={k} id={`scope-${k}`} />
                      <Label htmlFor={`scope-${k}`} className="font-normal cursor-pointer">{v}</Label>
                    </div>
                  ))}
                </RadioGroup>

                {scopeType === 'segment' && (
                  <Select value={scopeId} onValueChange={setScopeId}>
                    <SelectTrigger><SelectValue placeholder="Selecione um segmento" /></SelectTrigger>
                    <SelectContent>
                      {segments.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {scopeType === 'client' && (
                  <Select value={scopeId} onValueChange={setScopeId}>
                    <SelectTrigger><SelectValue placeholder="Selecione um cliente" /></SelectTrigger>
                    <SelectContent>
                      {clients.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-2">
                <Label>Período</Label>
                <Select value={periodPreset} onValueChange={v => setPeriodPreset(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_90d">Últimos 90 dias</SelectItem>
                    <SelectItem value="last_30d">Últimos 30 dias</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Seções do relatório</Label>
                {allSections.map(section => (
                  <div key={section} className="flex items-center gap-2">
                    <Checkbox
                      id={section}
                      checked={sections.includes(section)}
                      onCheckedChange={() => toggleSection(section)}
                    />
                    <Label htmlFor={section} className="font-normal cursor-pointer text-sm">{section}</Label>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Formato</Label>
                <RadioGroup value={format} onValueChange={v => setFormat(v as ReportFormat)}>
                  {(Object.entries(reportFormatLabels) as [ReportFormat, string][]).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2">
                      <RadioGroupItem value={k} id={`fmt-${k}`} />
                      <Label htmlFor={`fmt-${k}`} className="font-normal cursor-pointer">{v}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/30 p-4">
              <h3 className="font-medium text-sm">Resumo do relatório</h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground">Nome</span>
                <span className="font-medium">{name}</span>
                <span className="text-muted-foreground">Tipo</span>
                <span className="font-medium">{reportTypeLabels[type]}</span>
                <span className="text-muted-foreground">Escopo</span>
                <span className="font-medium">{scopeName || reportScopeLabels[scopeType]}</span>
                <span className="text-muted-foreground">Período</span>
                <span className="font-medium">{periodLabels[periodPreset]}</span>
                <span className="text-muted-foreground">Formato</span>
                <span className="font-medium">{reportFormatLabels[format]}</span>
              </div>
              <Separator />
              <div>
                <span className="text-xs text-muted-foreground">Seções ({sections.length})</span>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {sections.map(s => (
                    <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-8 pt-4 border-t">
          {step > 1 ? (
            <Button variant="outline" size="sm" onClick={() => setStep(s => s - 1)} className="gap-1">
              <ChevronLeft className="h-4 w-4" /> Voltar
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
          )}

          {step < 3 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)} disabled={!canAdvance()} className="gap-1">
              Próximo <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleGenerate} disabled={generating}>
              {generating ? 'Gerando…' : 'Gerar relatório'}
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
