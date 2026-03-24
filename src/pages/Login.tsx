import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import logo from '@/assets/churnai-logo-new.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        title: 'Erro ao entrar',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      navigate('/onboarding');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f8f8]">
      <div className="w-full max-w-[460px] bg-white rounded-2xl border border-border/40 shadow-sm p-10">
        <div className="flex flex-col items-center mb-8">
          <img src={logo} alt="ChurnAI" className="h-10 mb-6" />
          <h1 className="text-2xl font-bold text-foreground">Entrar no ChurnAI</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Acesse sua conta para gerenciar o risco de churn
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Email corporativo</label>
            <Input
              type="email"
              placeholder="nome@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 border-0 border-b border-border/60 rounded-none bg-transparent px-0 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-foreground"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Senha</label>
              <button
                type="button"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Esqueci minha senha
              </button>
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-11 border-0 border-b border-border/60 rounded-none bg-transparent px-0 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-foreground"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-lg bg-[#f5f7fa] p-3.5 mt-2">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <span className="text-xs text-muted-foreground leading-relaxed">
              Acesso liberado após configuração e treinamento do modelo com seu time.
            </span>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-foreground text-background hover:bg-foreground/90 rounded-xl text-sm font-semibold mt-2"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
