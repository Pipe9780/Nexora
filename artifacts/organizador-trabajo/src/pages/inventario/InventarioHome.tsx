import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { Monitor, ShoppingCart, ArrowRight } from "lucide-react";

const secciones = [
  {
    id: "tecnologia",
    titulo: "Inventario TI",
    descripcion: "Control de activos tecnológicos: equipos, seriales, hostnames, estados de asignación y más.",
    icono: Monitor,
    color: "from-blue-500/20 to-blue-600/5",
    borde: "border-blue-500/30",
    iconColor: "text-blue-400",
    ruta: "/inventario/tecnologia",
  },
  {
    id: "supermercado",
    titulo: "Inventario de Productos",
    descripcion: "Gestión de productos para supermercados y tiendas: precios, stock, categorías y proveedores.",
    icono: ShoppingCart,
    color: "from-emerald-500/20 to-emerald-600/5",
    borde: "border-emerald-500/30",
    iconColor: "text-emerald-400",
    ruta: "/inventario/supermercado",
  },
];

export default function InventarioHome() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Control de Inventario" subtitulo="Selecciona el tipo de inventario" />
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {secciones.map(s => {
            const Icon = s.icono;
            return (
              <button
                key={s.id}
                onClick={() => navigate(s.ruta)}
                className={`text-left p-6 rounded-2xl border bg-gradient-to-br ${s.color} ${s.borde} hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20 transition-all duration-200 group`}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className={`p-3 rounded-xl bg-black/20 ${s.iconColor}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </div>
                <h2 className="font-semibold text-lg mb-2">{s.titulo}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.descripcion}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
