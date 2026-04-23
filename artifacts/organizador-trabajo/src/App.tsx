import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Empresas from "@/pages/Empresas";
import Usuarios from "@/pages/Usuarios";
import InventarioHome from "@/pages/inventario/InventarioHome";
import InventarioTI from "@/pages/inventario/InventarioTI";
import InventarioSupermercado from "@/pages/inventario/InventarioSupermercado";
import VidaPersonal from "@/pages/VidaPersonal";

const queryClient = new QueryClient();

function Router() {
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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
