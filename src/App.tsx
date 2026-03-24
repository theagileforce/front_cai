import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import ClienteDetails from "./pages/ClienteDetails";
import Segmentos from "./pages/Segmentos";
import SegmentoDetails from "./pages/SegmentoDetails";
import Relatorios from "./pages/Relatorios";
import RelatorioDetails from "./pages/RelatorioDetails";
import Onboarding from "./pages/Onboarding";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<null | "loading" | "auth" | "unauth">("loading");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session ? "auth" : "unauth");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session ? "auth" : "unauth");
    });
    return () => subscription.unsubscribe();
  }, []);

  if (session === "loading") return null;
  if (session === "unauth") return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/onboarding" replace />} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/clientes" element={<ProtectedRoute><Clientes /></ProtectedRoute>} />
          <Route path="/clientes/:clientId" element={<ProtectedRoute><ClienteDetails /></ProtectedRoute>} />
          <Route path="/segmentos" element={<ProtectedRoute><Segmentos /></ProtectedRoute>} />
          <Route path="/segmentos/:segmentId" element={<ProtectedRoute><SegmentoDetails /></ProtectedRoute>} />
          <Route path="/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />
          <Route path="/relatorios/:reportId" element={<ProtectedRoute><RelatorioDetails /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
