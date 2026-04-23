import Navbar from "@/components/Navbar";
import { Heart, Clock, Star, Smile } from "lucide-react";

export default function VidaPersonal() {
  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Vida Personal" subtitulo="Próximamente disponible" />
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex p-6 rounded-3xl bg-pink-500/10 mb-6">
          <Heart className="w-16 h-16 text-pink-400" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Vida Personal</h1>
        <p className="text-muted-foreground text-lg mb-8">Este módulo está en desarrollo. Próximamente podrás organizar metas, hábitos, recordatorios y actividades de tu vida diaria.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 opacity-50">
          {[
            { icono: Star, titulo: "Metas personales", desc: "Define y sigue tus objetivos" },
            { icono: Clock, titulo: "Hábitos diarios", desc: "Construye rutinas saludables" },
            { icono: Smile, titulo: "Bienestar", desc: "Registra tu estado de ánimo" },
          ].map(f => (
            <div key={f.titulo} className="p-4 rounded-xl border border-white/10 text-left">
              <f.icono className="w-6 h-6 text-pink-400 mb-2" />
              <p className="font-medium text-sm">{f.titulo}</p>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
