import { TasaInfo } from "@/hooks/use-tasa-dolar";
import { Card, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Minus, RefreshCw, AlertCircle } from "lucide-react";

interface Props {
  tasaInfo: TasaInfo;
}

function MiniTooltip({ active, payload }: { active?: boolean; payload?: { value: number; payload: { fecha: string } }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1e293b] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-muted-foreground">{payload[0].payload.fecha}</p>
      <p className="font-bold text-white">{payload[0].value.toLocaleString("es-CO", { maximumFractionDigits: 0 })} COP</p>
    </div>
  );
}

export default function TasaDolarWidget({ tasaInfo }: Props) {
  const { tasa, fecha, tasaAnterior, historial, cargando, error } = tasaInfo;

  const diferencia = tasaAnterior !== null ? tasa - tasaAnterior : null;
  const pctCambio = tasaAnterior ? ((diferencia! / tasaAnterior) * 100).toFixed(2) : null;
  const subio = diferencia !== null ? diferencia > 0 : null;

  const chartData = historial.map((h) => ({
    fecha: h.fecha.slice(5),
    tasa: Math.round(h.tasa),
  }));

  return (
    <Card className="border-primary/20 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-row items-stretch">

          {/* Left: main info */}
          <div className="flex-1 p-4 space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">TRM Hoy · USD → COP</span>
              {cargando && <RefreshCw className="w-3 h-3 text-muted-foreground animate-spin flex-shrink-0" />}
            </div>

            {cargando ? (
              <div className="h-8 w-32 bg-white/5 rounded animate-pulse" />
            ) : (
              <div className="flex flex-wrap items-end gap-2">
                <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {tasa.toLocaleString("es-CO", { maximumFractionDigits: 0 })}
                  <span className="text-base sm:text-lg font-normal text-muted-foreground ml-1">COP</span>
                </p>

                {diferencia !== null && (
                  <div className={`flex items-center gap-1 pb-0.5 text-xs sm:text-sm font-semibold ${subio ? "text-red-400" : diferencia < 0 ? "text-green-400" : "text-muted-foreground"}`}>
                    {subio ? <TrendingUp className="w-3.5 h-3.5" /> : diferencia < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                    <span>{diferencia > 0 ? "+" : ""}{diferencia!.toFixed(0)} ({pctCambio}%)</span>
                  </div>
                )}
              </div>
            )}

            {!cargando && fecha && (
              <p className="text-xs text-muted-foreground">Actualizado: {fecha}</p>
            )}

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-amber-400 mt-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                <span>Usando tasa de referencia ($4,000)</span>
              </div>
            )}

            {!cargando && !error && tasaAnterior && diferencia !== 0 && (
              <p className="text-xs text-muted-foreground hidden sm:block">
                {subio
                  ? "El dolar subio — tus ganancias en COP aumentaron"
                  : "El dolar bajo — tus ganancias en COP disminuyeron"}
              </p>
            )}
          </div>

          {/* Right: mini chart — solo visible en pantallas medianas y grandes */}
          {chartData.length > 1 && (
            <div className="hidden sm:block w-40 md:w-52 h-24 my-auto px-2 py-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tasaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="fecha" hide />
                  <Tooltip content={<MiniTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="tasa"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#tasaGrad)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

        </div>
      </CardContent>
    </Card>
  );
}
