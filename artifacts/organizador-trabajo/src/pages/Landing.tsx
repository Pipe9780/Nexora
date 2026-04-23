import { useLocation } from "wouter";
import { Briefcase, Package, Users, Building2, Dumbbell, Heart, ArrowRight, LogOut, Settings } from "lucide-react";
import { useEmpresas } from "@/hooks/use-empresas";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const modulos = [
  {
    id: "trabajo",
    titulo: "Finanzas de Trabajo",
    descripcion: "Registra jornadas, horas y ganancias en USD/COP con tasa de cambio en vivo.",
    icono: Briefcase,
    color: "from-blue-500/20 to-blue-600/5",
    borde: "border-blue-500/30",
    iconColor: "text-blue-400",
    ruta: "/trabajo",
    disponible: true,
  },
  {
    id: "empresas",
    titulo: "Mis Empresas",
    descripcion: "Gestiona tus empresas activas, su inventario y todos sus recursos.",
    icono: Building2,
    color: "from-violet-500/20 to-violet-600/5",
    borde: "border-violet-500/30",
    iconColor: "text-violet-400",
    ruta: "/empresas",
    disponible: true,
  },
  {
    id: "inventario",
    titulo: "Control de Inventario",
    descripcion: "Inventario de activos TI, productos de supermercado y más.",
    icono: Package,
    color: "from-emerald-500/20 to-emerald-600/5",
    borde: "border-emerald-500/30",
    iconColor: "text-emerald-400",
    ruta: "/inventario",
    disponible: true,
  },
  {
    id: "usuarios",
    titulo: "Gestión de Usuarios",
    descripcion: "Administra usuarios, roles y accesos por empresa.",
    icono: Users,
    color: "from-amber-500/20 to-amber-600/5",
    borde: "border-amber-500/30",
    iconColor: "text-amber-400",
    ruta: "/usuarios",
    disponible: true,
  },
  {
    id: "personal",
    titulo: "Vida Personal",
    descripcion: "Organiza metas, hábitos y actividades de tu vida diaria.",
    icono: Heart,
    color: "from-pink-500/20 to-pink-600/5",
    borde: "border-pink-500/30 border-dashed",
    iconColor: "text-pink-400",
    ruta: "/personal",
    disponible: false,
  },
  {
    id: "gym",
    titulo: "GYM & Fitness",
    descripcion: "Seguimiento de rutinas, pesos y progreso físico.",
    icono: Dumbbell,
    color: "from-orange-500/20 to-orange-600/5",
    borde: "border-orange-500/30 border-dashed",
    iconColor: "text-orange-400",
    ruta: "/gym",
    disponible: false,
  },
];

export default function Landing() {
  const [, navigate] = useLocation();
  const { empresas } = useEmpresas();
  const { user, logout } = useAuth();
  const empresasActivas = empresas.filter(e => e.activa);

  return (
    <div className="min-h-[100dvh] w-full bg-background">
      {/* Header */}
      <div className="border-b border-white/10 bg-card/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/nexora-logo.png"
                alt="Nexora Manager"
                className="h-8 sm:h-10 w-auto"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Nexora Manager</h1>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {user ? <>Bienvenido, <span className="text-primary font-medium">{user.nombre}</span> · <span className="uppercase tracking-widest text-[10px] font-bold opacity-70">{user.rol}</span></> : "Organiza. Gestiona. Crece."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user?.rol === "owner" && (
                <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground" onClick={() => navigate("/configuracion")}>
                  <Settings className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Config</span>
                </Button>
              )}
              {user && (
                <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground" onClick={logout}>
                  <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Salir</span>
                </Button>
              )}
            </div>
          </div>

          {/* Empresas activas pill */}
          {empresasActivas.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {empresasActivas.slice(0, 5).map(e => (
                <button
                  key={e.id}
                  onClick={() => navigate("/empresas")}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-white/10 bg-card hover:bg-card/80 transition-colors"
                >
                  {e.logo ? (
                    <img src={e.logo} alt={e.nombre} className="w-4 h-4 rounded-full object-cover shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0" style={{ backgroundColor: e.color }}>
                      {e.iniciales}
                    </span>
                  )}
                  {e.nombre}
                </button>
              ))}
              {empresasActivas.length > 5 && (
                <span className="text-xs text-muted-foreground self-center">+{empresasActivas.length - 5} más</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modules grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-4">Módulos disponibles</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modulos.map(mod => {
            const Icon = mod.icono;
            return (
              <button
                key={mod.id}
                onClick={() => mod.disponible && navigate(mod.ruta)}
                className={`relative text-left p-5 sm:p-6 rounded-2xl border bg-gradient-to-br ${mod.color} ${mod.borde} transition-all duration-200 group ${
                  mod.disponible
                    ? "hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20 cursor-pointer"
                    : "opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-2.5 rounded-xl bg-black/20 ${mod.iconColor}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {mod.disponible ? (
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                  ) : (
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">Próximo</span>
                  )}
                </div>
                <h2 className="font-semibold text-base mb-1">{mod.titulo}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{mod.descripcion}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
