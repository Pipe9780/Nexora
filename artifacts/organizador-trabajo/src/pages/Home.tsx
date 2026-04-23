import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegistros, Registro } from "@/hooks/use-registros";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DollarSign, Clock, CalendarDays, Wallet, Pencil, Trash2, CalendarClock, CheckCircle2, Download } from "lucide-react";
import StatsSection from "@/components/StatsSection";
import TasaDolarWidget from "@/components/TasaDolarWidget";
import Navbar from "@/components/Navbar";
import { useTasaDolar } from "@/hooks/use-tasa-dolar";

function exportarCSV(registros: Registro[], tasaDolar: number) {
  const headers = ["Fecha","Hora Inicio","Hora Fin","Ganancia","Moneda","Equivalente USD","Equivalente COP"];
  const rows = registros.map(r => {
    const usd = r.moneda === "USD" ? r.dinero : r.dinero / tasaDolar;
    const cop = r.moneda === "COP" ? r.dinero : r.dinero * tasaDolar;
    return [r.fecha, r.inicio, r.fin, r.dinero, r.moneda, usd.toFixed(2), Math.round(cop)];
  });
  const csv = [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "jornadas_trabajo.csv"; a.click();
  URL.revokeObjectURL(url);
}

const formSchema = z.object({
  fecha: z.string().min(1, "La fecha es requerida"),
  inicio: z.string().min(1, "Hora de inicio es requerida"),
  fin: z.string().min(1, "Hora de fin es requerida"),
  dinero: z.coerce.number().min(0.01, "La ganancia debe ser mayor a 0"),
  moneda: z.enum(["USD", "COP"])
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const { registros, isLoaded, addRegistro, updateRegistro, deleteRegistro, inicioQuincena, setInicioQuincena, ultimoGuardado } = useRegistros();
  const tasaInfo = useTasaDolar();
  const tasaDolar = tasaInfo.tasa;
  const [editandoIndex, setEditandoIndex] = useState<number | null>(null);
  const [quincenaInput, setQuincenaInput] = useState("");
  const [mostrarGuardado, setMostrarGuardado] = useState(false);

  useEffect(() => {
    if (!ultimoGuardado) return;
    setMostrarGuardado(true);
    const t = setTimeout(() => setMostrarGuardado(false), 2500);
    return () => clearTimeout(t);
  }, [ultimoGuardado]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fecha: new Date().toISOString().split("T")[0],
      inicio: "09:00",
      fin: "17:00",
      dinero: 0,
      moneda: "USD"
    }
  });

  const onSubmit = (data: FormValues) => {
    if (editandoIndex !== null) {
      updateRegistro(editandoIndex, data);
      setEditandoIndex(null);
    } else {
      addRegistro(data);
    }
    
    // Reset specific fields but keep the date
    form.reset({
      fecha: data.fecha,
      inicio: "09:00",
      fin: "17:00",
      dinero: 0,
      moneda: "USD"
    });
  };

  const startEdit = (index: number, registro: Registro) => {
    setEditandoIndex(index);
    form.reset({
      fecha: registro.fecha,
      inicio: registro.inicio,
      fin: registro.fin,
      dinero: registro.dinero,
      moneda: registro.moneda
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditandoIndex(null);
    form.reset({
      fecha: new Date().toISOString().split("T")[0],
      inicio: "09:00",
      fin: "17:00",
      dinero: 0,
      moneda: "USD"
    });
  };

  const resumen = useMemo(() => {
    let hoyUSD = 0;
    let hoyCOP = 0;
    let semanaUSD = 0;
    let semanaCOP = 0;
    let quincenaUSD = 0;
    let quincenaCOP = 0;

    const hoy = new Date();
    const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    const inicioSemana = new Date(hoy);
    inicioSemana.setHours(0, 0, 0, 0);
    const day = inicioSemana.getDay();
    const diff = inicioSemana.getDate() - day + (day === 0 ? -6 : 1);
    inicioSemana.setDate(diff);

    const finSemana = new Date(inicioSemana);
    finSemana.setDate(inicioSemana.getDate() + 6);
    finSemana.setHours(23, 59, 59, 999);

    const quincenaStart = inicioQuincena
      ? (() => {
          const parts = inicioQuincena.split("-");
          const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          d.setHours(0, 0, 0, 0);
          return d;
        })()
      : null;

    registros.forEach((r) => {
      const parts = r.fecha.split("-");
      const rDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

      const valorUSD = r.moneda === "USD" ? r.dinero : r.dinero / tasaDolar;
      const valorCOP = r.moneda === "COP" ? r.dinero : r.dinero * tasaDolar;

      if (r.fecha === hoyStr) {
        hoyUSD += valorUSD;
        hoyCOP += valorCOP;
      }

      if (rDate >= inicioSemana && rDate <= finSemana) {
        semanaUSD += valorUSD;
        semanaCOP += valorCOP;
      }

      if (quincenaStart && rDate >= quincenaStart) {
        quincenaUSD += valorUSD;
        quincenaCOP += valorCOP;
      }
    });

    return {
      hoy: { usd: hoyUSD, cop: hoyCOP },
      semana: { usd: semanaUSD, cop: semanaCOP },
      quincena: { usd: quincenaUSD, cop: quincenaCOP }
    };
  }, [registros, inicioQuincena, tasaDolar]);

  if (!isLoaded) return null;

  const formatCurrency = (val: number, currency: "USD" | "COP") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "USD" ? 2 : 0
    }).format(val);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background">
      <Navbar titulo="Finanzas de Trabajo" subtitulo="Jornadas, horas y ganancias" />
      <div className="max-w-4xl mx-auto pb-20 pt-6 px-3 sm:px-6 md:px-8 space-y-5 sm:space-y-8">
        
        <header className="flex flex-col items-center justify-center text-center space-y-2 mb-4 sm:mb-6">
          <div className="bg-primary/20 p-3 sm:p-4 rounded-full mb-1 sm:mb-2">
            <Wallet className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">Finanzas de Trabajo</h1>
          <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-sm sm:max-w-md px-2">
            Registra tus jornadas, lleva control de tu tiempo y entiende tus ganancias en USD y COP.
          </p>
          {registros.length > 0 && (
            <Button variant="outline" size="sm" className="gap-1.5 mt-2" onClick={() => exportarCSV(registros, tasaDolar)}>
              <Download className="w-3.5 h-3.5" /> Exportar a Excel / CSV
            </Button>
          )}
        </header>

        <TasaDolarWidget tasaInfo={tasaInfo} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
          
          <div className="lg:col-span-5 space-y-4 sm:space-y-6 lg:space-y-8">
            <Card className="shadow-lg border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  {editandoIndex !== null ? "Editar Jornada" : "Registrar Jornada"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    
                    <FormField
                      control={form.control}
                      name="fecha"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="inicio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hora de Inicio</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="fin"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hora de Fin</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-5 gap-4">
                      <FormField
                        control={form.control}
                        name="dinero"
                        render={({ field }) => (
                          <FormItem className="col-span-3">
                            <FormLabel>Ganancia</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="moneda"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Moneda</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Moneda" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="COP">COP</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="pt-2 flex flex-col gap-2">
                      <Button type="submit" size="lg" className="w-full text-base font-medium" data-testid="button-submit">
                        {editandoIndex !== null ? "Actualizar Registro" : "Guardar Registro"}
                      </Button>
                      {editandoIndex !== null && (
                        <Button type="button" variant="outline" onClick={cancelEdit} className="w-full" data-testid="button-cancel">
                          Cancelar Edición
                        </Button>
                      )}
                      <div className={`flex items-center justify-center gap-1.5 text-sm text-emerald-400 font-medium transition-all duration-500 ${mostrarGuardado ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none"}`}>
                        <CheckCircle2 className="w-4 h-4" />
                        Guardado en tu navegador
                      </div>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none bg-card/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Resumen Financiero</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div className="p-4 rounded-xl bg-card border flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium mb-1">Total Hoy</p>
                    <p className="text-xl font-bold text-primary">{formatCurrency(resumen.hoy.usd, "USD")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground font-medium mb-1">En COP</p>
                    <p className="text-lg font-medium">{formatCurrency(resumen.hoy.cop, "COP")}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-card border flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium mb-1">Total Semana</p>
                    <p className="text-xl font-bold text-primary">{formatCurrency(resumen.semana.usd, "USD")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground font-medium mb-1">En COP</p>
                    <p className="text-lg font-medium">{formatCurrency(resumen.semana.cop, "COP")}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-card border flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium mb-1">Total Quincena</p>
                    {inicioQuincena ? (
                      <p className="text-xl font-bold text-primary">{formatCurrency(resumen.quincena.usd, "USD")}</p>
                    ) : (
                      <p className="text-sm text-amber-400 font-medium">Sin fecha de inicio</p>
                    )}
                  </div>
                  <div className="text-right">
                    {inicioQuincena ? (
                      <>
                        <p className="text-sm text-muted-foreground font-medium mb-1">En COP</p>
                        <p className="text-lg font-medium">{formatCurrency(resumen.quincena.cop, "COP")}</p>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">Configura abajo</p>
                    )}
                  </div>
                </div>

              </CardContent>
            </Card>

            <Card className="shadow-lg border-primary/10">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarClock className="w-4 h-4 text-primary" />
                  Inicio de Quincena
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {inicioQuincena && (
                  <div className="text-sm text-muted-foreground bg-card border rounded-lg px-3 py-2">
                    Quincena activa desde: <span className="font-semibold text-foreground">{inicioQuincena}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={quincenaInput}
                    onChange={(e) => setQuincenaInput(e.target.value)}
                    className="flex-1"
                    data-testid="input-inicio-quincena"
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (quincenaInput) {
                        setInicioQuincena(quincenaInput);
                        setQuincenaInput("");
                      }
                    }}
                    disabled={!quincenaInput}
                    data-testid="button-set-quincena"
                  >
                    {inicioQuincena ? "Actualizar" : "Iniciar"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Selecciona la fecha en que empezó tu quincena actual. Se guarda automáticamente y solo la cambias cuando empieces una nueva.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className="shadow-lg h-full min-h-[300px] lg:min-h-[500px]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-primary" />
                    Historial de Jornadas
                  </CardTitle>
                  {registros.length > 0 && (
                    <span className="text-xs text-emerald-400/80 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {registros.length} registro{registros.length !== 1 ? "s" : ""} guardado{registros.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {registros.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center opacity-60">
                    <Wallet className="w-16 h-16 mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium">No hay registros todavía</p>
                    <p className="text-sm">Agrega tu primera jornada para verla aquí.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {registros.map((registro, index) => (
                      <div 
                        key={index} 
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between gap-4 transition-colors ${
                          editandoIndex === index ? "border-accent bg-accent/10" : "bg-background hover:bg-card/80"
                        }`}
                      >
                        <div className="flex flex-col justify-center">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-foreground bg-secondary px-2 py-0.5 rounded text-sm">
                              {registro.fecha}
                            </span>
                            <span className="text-muted-foreground text-sm">
                              {registro.inicio} - {registro.fin}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <DollarSign className="w-4 h-4 text-emerald-400" />
                            <span className="text-lg font-bold text-emerald-400">
                              {registro.dinero} {registro.moneda}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2">
                              (~ {formatCurrency(registro.moneda === "USD" ? registro.dinero * tasaDolar : registro.dinero / tasaDolar, registro.moneda === "USD" ? "COP" : "USD")})
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 sm:justify-end">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="bg-accent/20 text-accent hover:bg-accent hover:text-accent-foreground"
                            onClick={() => startEdit(index, registro)}
                          >
                            <Pencil className="w-4 h-4 mr-1.5" />
                            Editar
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm" className="bg-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                                <Trash2 className="w-4 h-4 mr-1.5" />
                                Eliminar
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar este registro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer. Se eliminará la jornada del {registro.fecha} permanentemente de tu historial.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => deleteRegistro(index)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>

        {registros.length > 0 && (
          <div className="mt-8">
            <StatsSection registros={registros} tasaDolar={tasaDolar} />
          </div>
        )}

      </div>
    </div>
  );
}
