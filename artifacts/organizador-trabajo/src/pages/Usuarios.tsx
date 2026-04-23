import { useState } from "react";
import { useUsuarios, Usuario } from "@/hooks/use-usuarios";
import { useEmpresas } from "@/hooks/use-empresas";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Users, Mail, Phone, CheckCircle2, XCircle } from "lucide-react";

const FORM_EMPTY = { nombre: "", celular: "", correo: "", rol: "", empresaId: "", estado: "activo" as const };

export default function Usuarios() {
  const { usuarios, isLoaded, addUsuario, updateUsuario, deleteUsuario } = useUsuarios();
  const { empresas } = useEmpresas();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [form, setForm] = useState<typeof FORM_EMPTY>(FORM_EMPTY);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEmpresa, setFiltroEmpresa] = useState("todas");

  const abrirNuevo = () => { setEditando(null); setForm(FORM_EMPTY); setDialogOpen(true); };
  const abrirEditar = (u: Usuario) => {
    setEditando(u);
    setForm({ nombre: u.nombre, celular: u.celular, correo: u.correo, rol: u.rol, empresaId: u.empresaId, estado: u.estado });
    setDialogOpen(true);
  };

  const guardar = () => {
    if (!form.nombre.trim()) return;
    if (editando) updateUsuario(editando.id, form);
    else addUsuario(form);
    setDialogOpen(false);
  };

  const empresa = (id: string) => empresas.find(e => e.id === id);

  const filtrados = usuarios.filter(u => {
    const matchBusqueda = u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.correo.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.celular.includes(busqueda);
    const matchEmpresa = filtroEmpresa === "todas" || u.empresaId === filtroEmpresa;
    return matchBusqueda && matchEmpresa;
  });

  if (!isLoaded) return null;

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Gestión de Usuarios" subtitulo={`${usuarios.length} usuario${usuarios.length !== 1 ? "s" : ""}`} />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 space-y-5">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Input placeholder="Buscar por nombre, correo, celular..." value={busqueda} onChange={e => setBusqueda(e.target.value)} className="flex-1" />
          {empresas.length > 0 && (
            <Select value={filtroEmpresa} onValueChange={setFiltroEmpresa}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todas las empresas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las empresas</SelectItem>
                {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Button onClick={abrirNuevo} className="shrink-0 gap-2">
            <Plus className="w-4 h-4" /> Nuevo Usuario
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Total", value: usuarios.length, color: "text-foreground" },
            { label: "Activos", value: usuarios.filter(u => u.estado === "activo").length, color: "text-emerald-400" },
            { label: "Inactivos", value: usuarios.filter(u => u.estado === "inactivo").length, color: "text-red-400" },
          ].map(s => (
            <Card key={s.label} className="border-white/10">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* List */}
        {filtrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <Users className="w-16 h-16 mb-3 text-muted-foreground" />
            <p className="font-medium">{busqueda ? "Sin resultados" : "No hay usuarios aún"}</p>
            <p className="text-sm text-muted-foreground">{busqueda ? "Intenta otra búsqueda" : "Agrega el primer usuario"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtrados.map(u => {
              const emp = empresa(u.empresaId);
              return (
                <Card key={u.id} className="border-white/10">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                        {u.nombre.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{u.nombre}</span>
                          {u.rol && <span className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">{u.rol}</span>}
                          {u.estado === "activo"
                            ? <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium bg-emerald-400/10 px-2 py-0.5 rounded-full"><CheckCircle2 className="w-3 h-3" />Activo</span>
                            : <span className="flex items-center gap-1 text-[10px] text-red-400 font-medium bg-red-400/10 px-2 py-0.5 rounded-full"><XCircle className="w-3 h-3" />Inactivo</span>
                          }
                        </div>
                        <div className="flex flex-wrap gap-3 mt-1.5 text-sm text-muted-foreground">
                          {u.correo && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{u.correo}</span>}
                          {u.celular && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{u.celular}</span>}
                          {emp && (
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: emp.color }} />
                              {emp.nombre}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => abrirEditar(u)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar a {u.nombre}?</AlertDialogTitle>
                              <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteUsuario(u.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar Usuario" : "Nuevo Usuario"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Nombre completo *</Label>
              <Input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ej: Juan García" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Celular</Label>
                <Input value={form.celular} onChange={e => setForm(f => ({ ...f, celular: e.target.value }))} placeholder="+57 300 000 0000" />
              </div>
              <div className="space-y-1.5">
                <Label>Rol</Label>
                <Input value={form.rol} onChange={e => setForm(f => ({ ...f, rol: e.target.value }))} placeholder="Ej: Técnico, Admin..." />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Correo electrónico</Label>
              <Input type="email" value={form.correo} onChange={e => setForm(f => ({ ...f, correo: e.target.value }))} placeholder="usuario@empresa.com" />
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
              <Label>Estado</Label>
              <Select value={form.estado} onValueChange={(v: "activo" | "inactivo") => setForm(f => ({ ...f, estado: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="activo">Activo</SelectItem>
                  <SelectItem value="inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={guardar} disabled={!form.nombre.trim()}>{editando ? "Guardar cambios" : "Crear usuario"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
