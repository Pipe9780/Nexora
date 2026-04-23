import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Empresas from "@/pages/Empresas";
import Usuarios from "@/pages/Usuarios";
import InventarioHome from "@/pages/inventario/InventarioHome";
import InventarioTI from "@/pages/inventario/InventarioTI";
import InventarioSupermercado from "@/pages/inventario/InventarioSupermercado";
import VidaPersonal from "@/pages/VidaPersonal";
import Configuracion from "@/pages/Configuracion";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <img src="/nexora-logo.png" alt="Nexora" className="h-8 w-auto animate-pulse" />
          <p className="text-sm text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Login />;

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/trabajo" component={Home} />
      <Route path="/empresas" component={Empresas} />
      <Route path="/usuarios" component={Usuarios} />
      <Route path="/inventario" component={InventarioHome} />
      <Route path="/inventario/tecnologia" component={InventarioTI} />
      <Route path="/inventario/supermercado" component={InventarioSupermercado} />
      <Route path="/personal" component={VidaPersonal} />
      <Route path="/configuracion" component={Configuracion} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppRoutes />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
