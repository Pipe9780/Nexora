import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, BarChart2, Award } from "lucide-react";
import { Registro } from "@/hooks/use-registros";

const TASA_DOLAR = 4000;

const UMBRAL_BUENO = 50;
const UMBRAL_NORMAL = 30;

function getColor(usd: number) {
  if (usd >= UMBRAL_BUENO) return "#22c55e";
  if (usd >= UMBRAL_NORMAL) return "#f59e0b";
  return "#ef4444";
}

function getLabel(usd: number) {
  if (usd >= UMBRAL_BUENO) return "Buen día";
  if (usd >= UMBRAL_NORMAL) return "Día normal";
  return "Día flojo";
}

const DIAS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_ES_LARGO = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface Props {
  registros: Registro[];
}

interface TooltipPayload {
  value: number;
  payload: { label: string; usd: number };
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload || !payload.length) return null;
  const { label, usd } = payload[0].payload;
  const color = getColor(usd);
  const estado = getLabel(usd);
  return (
    <div className="bg-[#1e293b] border border-white/10 rounded-xl px-4 py-3 shadow-xl text-sm">
      <p className="font-semibold text-white mb-1">{label}</p>
      <p className="font-bold text-lg" style={{ color }}>${usd.toFixed(2)} USD</p>
      <p className="text-xs mt-1" style={{ color }}>{estado}</p>
    </div>
  );
}

export default function StatsSection({ registros }: Props) {
  const { chartData, mejorDia, peorDia, promedio, totalDias } = useMemo(() => {
    const porFecha: Record<string, number> = {};

    registros.forEach((r) => {
      const usd = r.moneda === "USD" ? r.dinero : r.dinero / TASA_DOLAR;
      porFecha[r.fecha] = (porFecha[r.fecha] || 0) + usd;
    });

    const fechas = Object.keys(porFecha).sort();

    const data = fechas.map((fecha) => {
      const parts = fecha.split("-");
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      const diaSemana = DIAS_ES[d.getDay()];
      const diaSemanaLargo = DIAS_ES_LARGO[d.getDay()];
      const dia = String(d.getDate()).padStart(2, "0");
      const mes = String(d.getMonth() + 1).padStart(2, "0");
      return {
        fecha,
        label: `${diaSemanaLargo} ${dia}/${mes}`,
        shortLabel: `${diaSemana} ${dia}`,
        usd: Number(porFecha[fecha].toFixed(2)),
      };
    });

    if (data.length === 0) {
      return { chartData: [], mejorDia: null, peorDia: null, promedio: 0, totalDias: 0 };
    }

    const sorted = [...data].sort((a, b) => b.usd - a.usd);
    const total = data.reduce((acc, d) => acc + d.usd, 0);

    return {
      chartData: data,
      mejorDia: sorted[0],
      peorDia: sorted[sorted.length - 1],
      promedio: total / data.length,
      totalDias: data.length,
    };
  }, [registros]);

  if (registros.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <BarChart2 className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold">Analítica de Rendimiento</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Mejor Dia</p>
                <p className="text-2xl font-bold text-green-400">${mejorDia?.usd.toFixed(2)}</p>
                <p className="text-sm text-green-300 mt-0.5">{mejorDia?.label}</p>
              </div>
              <div className="bg-green-500/20 p-2 rounded-lg">
                <Award className="w-5 h-5 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Peor Dia</p>
                <p className="text-2xl font-bold text-red-400">${peorDia?.usd.toFixed(2)}</p>
                <p className="text-sm text-red-300 mt-0.5">{peorDia?.label}</p>
              </div>
              <div className="bg-red-500/20 p-2 rounded-lg">
                <TrendingDown className="w-5 h-5 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Promedio Diario</p>
                <p className="text-2xl font-bold text-blue-400">${promedio.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{totalDias} {totalDias === 1 ? "día registrado" : "días registrados"}</p>
              </div>
              <div className="bg-blue-500/20 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Ganancias por Dia</CardTitle>
          <div className="flex items-center gap-4 pt-1">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block w-3 h-3 rounded-sm bg-green-500" />
              Buen dia ($50+)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block w-3 h-3 rounded-sm bg-amber-400" />
              Normal ($30–$49)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block w-3 h-3 rounded-sm bg-red-500" />
              Flojo (menos de $30)
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }} barCategoryGap="30%">
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="usd" radius={[6, 6, 0, 0]} maxBarSize={52}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(entry.usd)} fillOpacity={0.9} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
