import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TopNav } from '@/components/shell/TopNav';
import { AiChatSheet } from '@/components/chat/AiChatSheet';
import logo from '@/assets/churnai-logo-new.png';
import {
  Check, ArrowRight, ArrowLeft, Mail, MessageCircle,
  LayoutDashboard, Users, Timer, FileText, Sparkles, Info,
  Database, Settings2, Brain, Lightbulb, HelpCircle, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const steps = [
  { label: 'MODELO PRONTO' },
  { label: 'PREVISÕES' },
  { label: 'ASSISTENTE' },
  { label: 'CONCLUSÃO' },
];

const quickRepliesExamples = [
  'Por que este cliente está em risco?',
  'Explique os drivers de risco (SHAP)',
  'O que mudou nos últimos 90 dias?',
  'Quais clientes eu devo priorizar?',
  'Como usar o ChurnAI no dia a dia?',
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const navigate = useNavigate();

  const isCompletion = step === 3;

  return (
    <div className="min-h-screen bg-background">
      {isCompletion ? (
        <TopNav />
      ) : (
        <header className="border-b bg-card">
          <div className="flex h-14 items-center px-6">
            <img src={logo} alt="ChurnAI" className="h-9" />
          </div>
        </header>
      )}

      <main className="px-6 py-10 max-w-[680px] mx-auto">
        {/* Stepper */}
        {!isCompletion && (
          <div className="flex items-start justify-center mb-12">
            {steps.map((s, i) => (
              <div key={s.label} className="flex items-start">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex items-center justify-center h-9 w-9 rounded-full text-sm font-medium border-2 transition-colors',
                      i < step
                        ? 'bg-foreground border-foreground text-background'
                        : i === step
                          ? 'bg-background border-foreground text-foreground'
                          : 'bg-background border-muted-foreground/30 text-muted-foreground'
                    )}
                  >
                    {i < step ? <Check className="h-4 w-4" /> : i + 1}
                  </div>
                  <span
                    className={cn(
                      'text-[10px] mt-2 font-medium tracking-wider text-center w-24',
                      i <= step ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={cn(
                      'h-[2px] w-16 sm:w-24 mt-[18px]',
                      i < step ? 'bg-foreground' : 'bg-muted-foreground/20'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Step 1: Modelo pronto */}
        {step === 0 && (
          <Card>
            <CardContent className="p-8 space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-2">Seu ChurnAI está pronto</h2>
                <p className="text-muted-foreground">
                  Nos bastidores, nosso time integrou seus dados e treinou um modelo para prever risco de churn.
                </p>
              </div>

              <div className="flex gap-3 flex-wrap">
                <Badge className="gap-1.5 py-1.5 px-4 text-sm font-medium bg-[hsl(var(--risk-low)/0.12)] text-[hsl(var(--risk-low))] border border-[hsl(var(--risk-low)/0.25)] hover:bg-[hsl(var(--risk-low)/0.12)] shadow-none rounded-full">
                  <Database className="h-3.5 w-3.5" /> Dados recebidos
                </Badge>
                <Badge className="gap-1.5 py-1.5 px-4 text-sm font-medium bg-[hsl(var(--risk-low)/0.12)] text-[hsl(var(--risk-low))] border border-[hsl(var(--risk-low)/0.25)] hover:bg-[hsl(var(--risk-low)/0.12)] shadow-none rounded-full">
                  <Settings2 className="h-3.5 w-3.5" /> Dados processados
                </Badge>
                <Badge className="gap-1.5 py-1.5 px-4 text-sm font-medium bg-foreground text-background border-transparent hover:bg-foreground/90 shadow-none rounded-full">
                  <Brain className="h-3.5 w-3.5" /> Modelo treinado
                </Badge>
              </div>

              <div>
                <h3 className="font-semibold text-base mb-4">O que isso significa?</h3>
                <div className="space-y-4">
                  {[
                    'Você já pode ver um ranking de risco por cliente',
                    'Você pode entender os principais drivers de risco (SHAP)',
                    'Você pode priorizar ações com base no risco',
                  ].map((text) => (
                    <div key={text} className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0 h-5 w-5 rounded-full border-2 border-muted-foreground/40 flex items-center justify-center">
                        <Check className="h-3 w-3 text-muted-foreground/60" />
                      </div>
                      <span className="text-muted-foreground">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <div className="flex items-center gap-3 p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors">
                    <MessageCircle className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Precisa de ajuda com os dados?</p>
                      <p className="text-sm text-muted-foreground">Falar com nosso time</p>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Falar com nosso time</DialogTitle></DialogHeader>
                  <div className="space-y-3 mt-2">
                    <Button variant="outline" className="w-full justify-start gap-2"><Mail className="h-4 w-4" /> Enviar email para suporte@churnai.com</Button>
                    <Button variant="outline" className="w-full justify-start gap-2"><MessageCircle className="h-4 w-4" /> Abrir WhatsApp</Button>
                  </div>
                </DialogContent>
              </Dialog>

              <div className="flex justify-end pt-2">
                <Button onClick={() => setStep(1)} className="gap-2 bg-foreground text-background hover:bg-foreground/90 px-6">
                  Próximo <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Previsões */}
        {step === 1 && (
          <Card>
            <CardContent className="p-8 space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-2">Como ler o risco de churn</h2>
                <p className="text-muted-foreground">
                  As previsões e análises desta versão consideram, por padrão, os últimos 90 dias.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-[hsl(var(--risk-low)/0.25)] p-6 text-center space-y-3 bg-[hsl(var(--risk-low)/0.05)]">
                  <Badge className="bg-[hsl(var(--risk-low)/0.15)] text-[hsl(var(--risk-low))] border border-[hsl(var(--risk-low)/0.3)] hover:bg-[hsl(var(--risk-low)/0.15)] font-semibold px-4 py-0.5 shadow-none">
                    Baixo
                  </Badge>
                  <p className="text-sm text-muted-foreground">acompanhar</p>
                </div>
                <div className="rounded-xl border border-[hsl(var(--risk-medium)/0.25)] p-6 text-center space-y-3 bg-[hsl(var(--risk-medium)/0.06)]">
                  <Badge className="bg-[hsl(var(--risk-medium)/0.15)] text-[hsl(var(--risk-medium))] border border-[hsl(var(--risk-medium)/0.3)] hover:bg-[hsl(var(--risk-medium)/0.15)] font-semibold px-4 py-0.5 shadow-none">
                    Médio
                  </Badge>
                  <p className="text-sm text-muted-foreground">investigar</p>
                </div>
                <div className="rounded-xl border border-[hsl(var(--risk-high)/0.2)] p-6 text-center space-y-3 bg-[hsl(var(--risk-high)/0.04)]">
                  <Badge className="bg-[hsl(var(--risk-high)/0.12)] text-[hsl(var(--risk-high))] border border-[hsl(var(--risk-high)/0.25)] hover:bg-[hsl(var(--risk-high)/0.12)] font-semibold px-4 py-0.5 shadow-none">
                    Alto
                  </Badge>
                  <p className="text-sm text-muted-foreground">priorizar</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl border border-border bg-muted/30">
                <Info className="h-5 w-5 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="font-bold text-sm">Por que 90 dias?</p>
                  <p className="text-sm text-primary mt-0.5">
                    Essa janela está alinhada com a previsão de churn para os próximos 3 meses.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-base flex items-center gap-2 mb-2">
                  Drivers de risco (SHAP)
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">
                      SHAP é o método usado para explicar quais fatores mais influenciaram a previsão de risco.
                    </TooltipContent>
                  </Tooltip>
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Drivers de risco mostram os fatores que mais influenciaram a previsão para um cliente. Eles ajudam a entender não apenas <strong className="text-foreground">quem</strong> está em risco, mas <strong className="text-foreground">por que</strong>.
                </p>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(0)} className="gap-2 text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-4 w-4" /> Voltar
                </Button>
                <Button onClick={() => setStep(2)} className="gap-2 bg-foreground text-background hover:bg-foreground/90 px-6">
                  Próximo <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Assistente de IA */}
        {step === 2 && (
          <Card>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4 text-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Use a IA para ganhar velocidade</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    O assistente pode explicar riscos, resumir drivers e sugerir próximos passos — e também tirar dúvidas sobre o produto.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl p-6 space-y-4 bg-[#fcfafc] border-0 shadow-none">
                  <div className="flex items-center gap-2 font-semibold">
                    <Lightbulb className="h-4 w-4 text-orange-500" /> Insights dos seus dados
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li>• Por que este cliente está em risco?</li>
                    <li>• O que mudou nos últimos 90 dias?</li>
                    <li>• Quais clientes eu devo priorizar?</li>
                  </ul>
                  <Button variant="outline" size="sm" onClick={() => setChatOpen(true)} className="gap-1.5 w-full font-medium bg-white border border-border/50 shadow-none hover:bg-[#f5f5f5] hover:text-foreground">
                    <Sparkles className="h-3.5 w-3.5" /> Abrir Pergunte à IA
                  </Button>
                </div>

                <div className="rounded-xl p-6 space-y-4 bg-[#fcfafc] border-0 shadow-none">
                  <div className="flex items-center gap-2 font-semibold">
                    <HelpCircle className="h-4 w-4 text-blue-500" /> Dúvidas sobre o produto
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li>• Como funciona o risco de churn?</li>
                    <li>• O que são drivers de risco (SHAP)?</li>
                    <li>• Como usar Segmentos e Relatórios?</li>
                  </ul>
                  <Dialog open={examplesOpen} onOpenChange={setExamplesOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-1.5 w-full font-medium bg-white border border-border/50 shadow-none hover:bg-[#f5f5f5] hover:text-foreground">
                        Ver exemplos de perguntas <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Exemplos de perguntas</DialogTitle></DialogHeader>
                      <div className="space-y-2 mt-2">
                        {quickRepliesExamples.map(q => (
                          <div key={q} className="flex items-center gap-2 p-2 rounded-md bg-muted text-sm">
                            <Sparkles className="h-3.5 w-3.5 text-foreground shrink-0" />
                            {q}
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)} className="gap-2 text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-4 w-4" /> Voltar
                </Button>
                <Button onClick={() => setStep(3)} className="gap-2 bg-foreground text-background hover:bg-foreground/90 px-6">
                  Próximo <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Conclusão */}
        {step === 3 && (
          <div className="space-y-8 max-w-[600px] mx-auto pt-6">
            <div className="text-center">
              <h1 className="text-3xl font-bold">Tudo pronto para começar</h1>
              <p className="text-muted-foreground mt-2">Agora você pode explorar o ChurnAI e acompanhar seus clientes.</p>
            </div>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-5">Próximos passos</h3>
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: 'Abrir Visão Geral', path: '/dashboard', icon: LayoutDashboard },
                    { label: 'Abrir Clientes', path: '/clientes', icon: Users },
                    { label: 'Abrir Segmentos', path: '/segmentos', icon: Timer },
                    { label: 'Abrir Relatórios', path: '/relatorios', icon: FileText },
                  ].map(item => (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="flex flex-col items-center gap-2 py-3 rounded-lg hover:bg-muted transition-colors text-center"
                    >
                      <item.icon className="h-6 w-6 text-foreground" />
                      <span className="text-xs font-medium text-foreground">{item.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#fdfdfd] border-border/50 shadow-none">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Quick wins</h3>
                <div className="space-y-3">
                  {[
                    'Perguntar à IA sobre um cliente crítico',
                    'Criar um segmento por risco',
                    'Exportar um resumo para liderança',
                  ].map((text) => (
                    <div key={text} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-[hsl(var(--risk-low))] shrink-0" />
                      <span className="text-sm">{text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center pt-2">
              <Button
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="bg-foreground text-background hover:bg-foreground/90 px-8 gap-2"
              >
                Entrar no ChurnAI <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>

      <AiChatSheet open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  );
}
