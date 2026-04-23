import { useState, useMemo } from "react";
import { useActivosTI, ActivoTI, EstadoActivo } from "@/hooks/use-activos-ti";
import { useEmpresas } from "@/hooks/use-empresas";
import { useUsuarios } from "@/hooks/use-usuarios";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Monitor, Download } from "lucide-react";

const TIPOS = ["Laptop","Desktop","Monitor","Teclado","Mouse","Impresora","Servidor","Switch","Router","Teléfono IP","UPS","Tablet","Celular","Disco Duro","Proyector","Cámara IP","Otro"];
const MARCAS = ["Dell","HP","Lenovo","Apple","Asus","Acer","Samsung","LG","Cisco","TP-Link","Epson","Canon","Otro"];

const ESTADOS: { value: EstadoActivo; label: string; color: string }[] = [
  { value: "en_stock", label: "En Stock", color: "bg-blue-400/10 text-blue-400" },
  { value: "asignado", label: "Asignado", color: "bg-emerald-400/10 text-emerald-400" },
  { value: "en_reparacion", label: "En Reparación", color: "bg-amber-400/10 text-amber-400" },
  { value: "dado_de_baja", label: "Dado de Baja", color: "bg-red-400/10 text-red-400" },
];

const FORM_EMPTY: Omit<ActivoTI, "id" | "createdAt"> = {
  serial: "", tipo: "", hostname: "", marca: "", modelo: "",
  empresaId: "", estado: "en_stock", usuarioAsignado: "", fechaAdquisicion: "", notas: "",
};

function exportarCSV(activos: ActivoTI[], empresas: ReturnType<typeof useEmpresas>["empresas"]) {
  const headers = ["Serial","Tipo","Hostname","Marca","Modelo","Empresa","Estado","Usuario Asignado","Fecha Adquisición","Notas"];
  const rows = activos.map(a => [
    a.serial, a.tipo, a.hostname, a.marca, a.modelo,
    empresas.find(e => e.id === a.empresaId)?.nombre ?? "",
    ESTADOS.find(s => s.value === a.estado)?.label ?? a.estado,
    a.usuarioAsignado, a.fechaAdquisicion, a.notas
  ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "inventario_ti.csv"; a.click();
  URL.revokeObjectURL(url);
}

export default function InventarioTI() {
  const { activos, isLoaded, addActivo, updateActivo, deleteActivo } = useActivosTI();
  const { empresas } = useEmpresas();
  const { usuarios } = useUsuarios();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<ActivoTI | null>(null);
  const [form, setForm] = useState(FORM_EMPTY);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroEmpresa, setFiltroEmpresa] = useState("todas");

  const abrirNuevo = () => { setEditando(null); setForm(FORM_EMPTY); setDialogOpen(true); };
  const abrirEditar = (a: ActivoTI) => {
    setEditando(a);
    const { id: _id, createdAt: _c, ...rest } = a;
    setForm(rest);
    setDialogOpen(true);
  };

  const guardar = () => {
    if (!form.serial.trim() && !form.hostname.trim()) return;
    if (editando) updateActivo(editando.id, form);
    else addActivo(form);
    setDialogOpen(false);
  };

  const filtrados = useMemo(() => activos.filter(a => {
    const q = busqueda.toLowerCase();
    const matchQ = !q || [a.serial, a.hostname, a.marca, a.modelo, a.tipo, a.usuarioAsignado].some(v => v.toLowerCase().includes(q));
    const matchE = filtroEstado === "todos" || a.estado === filtroEstado;
    const matchEmp = filtroEmpresa === "todas" || a.empresaId === filtroEmpresa;
    return matchQ && matchE && matchEmp;
  }), [activos, busqueda, filtroEstado, filtroEmpresa]);

  const estadoBadge = (estado: EstadoActivo) => {
    const s = ESTADOS.find(e => e.value === estado);
    return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s?.color}`}>{s?.label}</span>;
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Inventario TI" subtitulo={`${activos.length} activo${activos.length !== 1 ? "s" : ""}`} />
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-5">

        {/* Toolbar */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input placeholder="Buscar por serial, hostname, marca, modelo..." value={busqueda} onChange={e => setBusqueda(e.target.value)} className="flex-1" />
            <Button onClick={abrirNuevo} className="shrink-0 gap-2"><Plus className="w-4 h-4" />Agregar Activo</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={filtroEstado} onValueChange={setFiltroEstado}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Estado" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                {ESTADOS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {empresas.length > 0 && (
              <Select value={filtroEmpresa} onValueChange={setFiltroEmpresa}>
                <SelectTrigger className="w-48"><SelectValue placeholder="Empresa" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas las empresas</SelectItem>
                  {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {activos.length > 0 && (
              <Button variant="outline" size="sm" className="gap-1.5 ml-auto" onClick={() => exportarCSV(activos, empresas)}>
                <Download className="w-3.5 h-3.5" />Exportar CSV
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ESTADOS.map(s => (
            <Card key={s.value} className="border-white/10 cursor-pointer hover:border-white/20 transition-colors" onClick={() => setFiltroEstado(filtroEstado === s.value ? "todos" : s.value)}>
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                <p className="text-xl font-bold">{activos.filter(a => a.estado === s.value).length}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Table / Cards */}
        {filtrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <Monitor className="w-16 h-16 mb-3 text-muted-foreground" />
            <p className="font-medium">{busqueda || filtroEstado !== "todos" ? "Sin resultados" : "No hay activos aún"}</p>
            <p className="text-sm text-muted-foreground">Agrega el primer activo tecnológico</p>
          </div>
        ) : (
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-card/60">
                <tr>
                  {["Serial","Tipo","Hostname","Marca / Modelo","Empresa","Estado","Usuario","Acciones"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtrados.map(a => (
                  <tr key={a.id} className="hover:bg-card/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{a.serial || "—"}</td>
                    <td className="px-4 py-3">{a.tipo || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{a.hostname || "—"}</td>
                    <td className="px-4 py-3">{[a.marca, a.modelo].filter(Boolean).join(" / ") || "—"}</td>
                    <td className="px-4 py-3 text-xs">{empresas.find(e => e.id === a.empresaId)?.nombre ?? "—"}</td>
                    <td className="px-4 py-3">{estadoBadge(a.estado)}</td>
                    <td className="px-4 py-3 text-xs">{a.usuarioAsignado || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => abrirEditar(a)}><Pencil className="w-3 h-3" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="w-3 h-3" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>¿Eliminar activo?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteActivo(a.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile cards */}
        {filtrados.length > 0 && (
          <div className="sm:hidden space-y-3">
            {filtrados.map(a => (
              <Card key={a.id} className="border-white/10">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs bg-white/5 px-2 py-0.5 rounded">{a.serial || "Sin serial"}</span>
                        {estadoBadge(a.estado)}
                      </div>
                      <p className="font-medium mt-1">{[a.marca, a.modelo].filter(Boolean).join(" ") || a.tipo}</p>
                      {a.hostname && <p className="text-xs text-muted-foreground font-mono">{a.hostname}</p>}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => abrirEditar(a)}><Pencil className="w-3 h-3" /></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>¿Eliminar activo?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteActivo(a.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  {(a.empresaId || a.usuarioAsignado) && (
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-1">
                      {a.empresaId && <span>{empresas.find(e => e.id === a.empresaId)?.nombre}</span>}
                      {a.usuarioAsignado && <span>• {a.usuarioAsignado}</span>}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Dialog form */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editando ? "Editar Activo TI" : "Nuevo Activo TI"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Serial</Label>
                <Input value={form.serial} onChange={e => setForm(f => ({ ...f, serial: e.target.value }))} placeholder="Ej: SN123456789" />
              </div>
              <div className="space-y-1.5">
                <Label>Tipo de activo</Label>
                <Select value={form.tipo} onValueChange={v => setForm(f => ({ ...f, tipo: v }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>{TIPOS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Hostname / Nombre de equipo</Label>
              <Input value={form.hostname} onChange={e => setForm(f => ({ ...f, hostname: e.target.value }))} placeholder="Ej: LAPTOP-JUAN01" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Marca</Label>
                <Select value={form.marca} onValueChange={v => setForm(f => ({ ...f, marca: v }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>{MARCAS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Modelo</Label>
                <Input value={form.modelo} onChange={e => setForm(f => ({ ...f, modelo: e.target.value }))} placeholder="Ej: ThinkPad X1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Select value={form.estado} onValueChange={v => setForm(f => ({ ...f, estado: v as EstadoActivo }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ESTADOS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Fecha adquisición</Label>
                <Input type="date" value={form.fechaAdquisicion} onChange={e => setForm(f => ({ ...f, fechaAdquisicion: e.target.value }))} />
              </div>
            </div>
            {empresas.length > 0 && (
              <div className="space-y-1.5">
                <Label>Empresa</Label>
                <Select value={form.empresaId || "__none"} onValueChange={v => setForm(f => ({ ...f, empresaId: v === "__none" ? "" : v }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar empresa..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">Sin empresa</SelectItem>
                    {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Usuario asignado</Label>
              <Input value={form.usuarioAsignado} onChange={e => setForm(f => ({ ...f, usuarioAsignado: e.target.value }))} placeholder="Nombre del usuario o dejar vacío" />
            </div>
            <div className="space-y-1.5">
              <Label>Notas</Label>
              <Textarea value={form.notas} onChange={e => setForm(f => ({ ...f, notas: e.target.value }))} placeholder="Observaciones adicionales..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={guardar} disabled={!form.serial.trim() && !form.hostname.trim()}>{editando ? "Guardar cambios" : "Agregar activo"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
