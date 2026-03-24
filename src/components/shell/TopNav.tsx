import { useLocation, Link } from 'react-router-dom';
import { Search, Settings, Bell, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AiChatSheet } from '@/components/chat/AiChatSheet';
import logo from '@/assets/churnai-logo-nobg.png';
import { cn } from '@/lib/utils';
import { useMemo, useState } from 'react';

const navLinks = [
  { label: 'Visão Geral', path: '/dashboard' },
  { label: 'Clientes', path: '/clientes' },
  { label: 'Segmentos', path: '/segmentos' },
  { label: 'Relatórios', path: '/relatorios' },
];

const LOGO_WIDTH = 140;
const LOGO_HEIGHT = 36;

export function TopNav() {
  const location = useLocation();
  const [chatOpen, setChatOpen] = useState(false);

  const segmentosTarget = useMemo(() => {
    if (location.pathname !== '/dashboard') return '/segmentos';

    const params = new URLSearchParams(location.search);
    const scope = params.get('scope');
    const segmentId = params.get('segmentId');

    return scope === 'segment' && segmentId ? `/segmentos/${segmentId}` : '/segmentos';
  }, [location.pathname, location.search]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-card">
        <div className="flex h-14 items-center gap-4 px-6">
          <Link to="/dashboard" className="flex w-[140px] shrink-0 items-center">
            <img
              src={logo}
              alt="ChurnAI"
              width={LOGO_WIDTH}
              height={LOGO_HEIGHT}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="h-9 w-[140px] object-contain"
            />
          </Link>

          <nav className="mx-auto flex items-center gap-1">
            {navLinks.map((link) => {
              const targetPath = link.label === 'Segmentos' ? segmentosTarget : link.path;

              return (
                <Link
                  key={link.path}
                  to={targetPath}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    location.pathname.startsWith(link.path)
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button size="sm" onClick={() => setChatOpen(true)} className="gap-1.5">
              <Sparkles className="h-4 w-4" />
              Pergunte a AI
            </Button>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar..." className="h-8 w-44 pl-8 text-sm" />
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Bell className="h-4 w-4" />
            </Button>
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-accent text-xs text-accent-foreground">JV</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>
      <AiChatSheet open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}
