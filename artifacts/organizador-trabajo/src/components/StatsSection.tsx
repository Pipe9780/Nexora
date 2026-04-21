import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, BarChart2, Award, Sunrise, Sunset } from "lucide-react";
import { Registro } from "@/hooks/use-registros";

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

function esMañana(hora: string) {
  const horas = parseInt(hora.split(":")[0], 10);
  return horas < 12;
}

const DIAS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_ES_LARGO = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface Props {
  registros: Registro[];
  tasaDolar: number;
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

export default function StatsSection({ registros, tasaDolar }: Props) {
  const { chartData, mejorDia, peorDia, promedio, totalDias, manana, tarde } = useMemo(() => {
    const porFecha: Record<string, number> = {};
    let mananaUSD = 0;
    let tardeUSD = 0;
    let mananaCount = 0;
    let tardeCount = 0;

    registros.forEach((r) => {
      const usd = r.moneda === "USD" ? r.dinero : r.dinero / tasaDolar;
      porFecha[r.fecha] = (porFecha[r.fecha] || 0) + usd;

      if (esMañana(r.inicio)) {
        mananaUSD += usd;
        mananaCount++;
      } else {
        tardeUSD += usd;
        tardeCount++;
      }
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
      return {
        chartData: [],
        mejorDia: null,
        peorDia: null,
        promedio: 0,
        totalDias: 0,
        manana: { total: 0, count: 0, promedio: 0 },
        tarde: { total: 0, count: 0, promedio: 0 },
      };
    }

    const sorted = [...data].sort((a, b) => b.usd - a.usd);
    const total = data.reduce((acc, d) => acc + d.usd, 0);

    return {
      chartData: data,
      mejorDia: sorted[0],
      peorDia: sorted[sorted.length - 1],
      promedio: total / data.length,
      totalDias: data.length,
      manana: {
        total: mananaUSD,
        count: mananaCount,
        promedio: mananaCount > 0 ? mananaUSD / mananaCount : 0,
      },
      tarde: {
        total: tardeUSD,
        count: tardeCount,
        promedio: tardeCount > 0 ? tardeUSD / tardeCount : 0,
      },
    };
  }, [registros, tasaDolar]);

  if (registros.length === 0) return null;

  const totalHorario = manana.total + tarde.total;
  const pctManana = totalHorario > 0 ? (manana.total / totalHorario) * 100 : 50;
  const pctTarde = 100 - pctManana;
  const mejorHorario = manana.total >= tarde.total ? "mañana" : "tarde";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart2 className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold">Analítica de Rendimiento</h2>
      </div>

      {/* Metric cards */}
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

      {/* Morning vs Afternoon */}
      {(manana.count > 0 || tarde.count > 0) && (
        <Card className="shadow-lg overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Manana vs Tarde</CardTitle>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/20 text-primary">
                Mejor horario: {mejorHorario === "mañana" ? "Manana" : "Tarde"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">

            <div className="grid grid-cols-2 gap-3">
              {/* Mañana */}
              <div className={`relative p-4 rounded-xl border transition-all ${mejorHorario === "mañana" ? "border-amber-400/50 bg-amber-400/8" : "border-white/8 bg-white/3"}`}>
                {mejorHorario === "mañana" && (
                  <span className="absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 uppercase tracking-wide">
                    Lider
                  </span>
                )}
                <div className="flex items-center gap-2 mb-3">
                  <div className="bg-amber-400/15 p-1.5 rounded-lg">
                    <Sunrise className="w-4 h-4 text-amber-400" />
                  </div>
                  <span className="text-sm font-semibold text-amber-300">Manana</span>
                </div>
                <p className="text-xs text-muted-foreground mb-0.5">00:00 – 11:59</p>
                <p className="text-2xl font-bold text-white">${manana.total.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {manana.count} {manana.count === 1 ? "sesion" : "sesiones"} · prom. ${manana.promedio.toFixed(2)}
                </p>
              </div>

              {/* Tarde */}
              <div className={`relative p-4 rounded-xl border transition-all ${mejorHorario === "tarde" ? "border-violet-400/50 bg-violet-400/8" : "border-white/8 bg-white/3"}`}>
                {mejorHorario === "tarde" && (
                  <span className="absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-400/20 text-violet-300 uppercase tracking-wide">
                    Lider
                  </span>
                )}
                <div className="flex items-center gap-2 mb-3">
                  <div className="bg-violet-400/15 p-1.5 rounded-lg">
                    <Sunset className="w-4 h-4 text-violet-400" />
                  </div>
                  <span className="text-sm font-semibold text-violet-300">Tarde</span>
                </div>
                <p className="text-xs text-muted-foreground mb-0.5">12:00 – 23:59</p>
                <p className="text-2xl font-bold text-white">${tarde.total.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {tarde.count} {tarde.count === 1 ? "sesion" : "sesiones"} · prom. ${tarde.promedio.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Progress bar comparison */}
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>Manana {pctManana.toFixed(0)}%</span>
                <span>Tarde {pctTarde.toFixed(0)}%</span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/5">
                <div
                  className="h-full rounded-l-full bg-amber-400 transition-all duration-700"
                  style={{ width: `${pctManana}%` }}
                />
                <div
                  className="h-full rounded-r-full bg-violet-400 transition-all duration-700"
                  style={{ width: `${pctTarde}%` }}
                />
              </div>
            </div>

          </CardContent>
        </Card>
      )}

      {/* Daily bar chart */}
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
