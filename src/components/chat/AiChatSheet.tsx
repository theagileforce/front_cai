import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AiChatSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const quickReplies = [
  'Por que este cliente está em risco?',
  'Explique os drivers de risco (SHAP)',
  'O que mudou nos últimos 90 dias?',
  'Quais clientes eu devo priorizar?',
  'Como usar o ChurnAI no dia a dia?',
];

const mockMessages = [
  { role: 'assistant' as const, content: 'Olá! Sou o assistente ChurnAI. Posso explicar o risco, os drivers (SHAP) e sugerir próximos passos. Também posso tirar dúvidas sobre o produto. Como posso ajudar?' },
];

export function AiChatSheet({ open, onOpenChange }: AiChatSheetProps) {
  const [messages, setMessages] = useState(mockMessages);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'assistant', content: `Entendido! Vou analisar sua pergunta sobre "${input}". Esta é uma resposta simulada do assistente.` }]);
    setInput('');
  };

  const handleQuickReply = (text: string) => {
    setMessages(prev => [...prev, { role: 'assistant', content: `Boa pergunta! Sobre "${text}": esta é uma resposta mock do assistente ChurnAI.` }]);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[440px] flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-5 w-5 text-primary" />
            ChurnAI — Assistente
          </SheetTitle>
          <p className="text-sm text-muted-foreground">
            Posso explicar o risco, os drivers (SHAP) e sugerir próximos passos. Também posso tirar dúvidas sobre o produto.
          </p>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-sm">
                {msg.content}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {quickReplies.map(text => (
              <Badge
                key={text}
                variant="outline"
                className="cursor-pointer hover:bg-muted transition-colors py-1.5 px-3 text-xs"
                onClick={() => handleQuickReply(text)}
              >
                {text}
              </Badge>
            ))}
          </div>
        </ScrollArea>

        <div className="border-t px-6 py-3">
          <div className="flex gap-2">
            <Input
              placeholder="Pergunte algo..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="text-sm"
            />
            <Button size="icon" onClick={handleSend}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
