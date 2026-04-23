import { useState } from "react";
import { useEmpresas, Empresa } from "@/hooks/use-empresas";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Building2, CheckCircle2, XCircle } from "lucide-react";

const FORM_EMPTY = { nombre: "", descripcion: "", activa: true };

export default function Empresas() {
  const { empresas, isLoaded, addEmpresa, updateEmpresa, deleteEmpresa } = useEmpresas();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<Empresa | null>(null);
  const [form, setForm] = useState(FORM_EMPTY);
  const [busqueda, setBusqueda] = useState("");

  const abrirNueva = () => {
    setEditando(null);
    setForm(FORM_EMPTY);
    setDialogOpen(true);
  };

  const abrirEditar = (e: Empresa) => {
    setEditando(e);
    setForm({ nombre: e.nombre, descripcion: e.descripcion, activa: e.activa });
    setDialogOpen(true);
  };

  const guardar = () => {
    if (!form.nombre.trim()) return;
    if (editando) {
      updateEmpresa(editando.id, form);
    } else {
      addEmpresa(form, empresas.length);
    }
    setDialogOpen(false);
  };

  const filtradas = empresas.filter(e =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    e.descripcion.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (!isLoaded) return null;

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Mis Empresas" subtitulo={`${empresas.length} empresa${empresas.length !== 1 ? "s" : ""} registrada${empresas.length !== 1 ? "s" : ""}`} />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 space-y-5">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Buscar empresa..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="flex-1"
          />
          <Button onClick={abrirNueva} className="shrink-0 gap-2">
            <Plus className="w-4 h-4" />
            Nueva Empresa
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Total", value: empresas.length, color: "text-foreground" },
            { label: "Activas", value: empresas.filter(e => e.activa).length, color: "text-emerald-400" },
            { label: "Inactivas", value: empresas.filter(e => !e.activa).length, color: "text-red-400" },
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
        {filtradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <Building2 className="w-16 h-16 mb-3 text-muted-foreground" />
            <p className="font-medium">{busqueda ? "Sin resultados" : "No hay empresas aún"}</p>
            <p className="text-sm text-muted-foreground">{busqueda ? "Intenta otra búsqueda" : "Agrega tu primera empresa"}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtradas.map(empresa => (
              <Card key={empresa.id} className={`border-white/10 transition-opacity ${!empresa.activa ? "opacity-60" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                      style={{ backgroundColor: empresa.color }}
                    >
                      {empresa.iniciales}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold truncate">{empresa.nombre}</h3>
                        {empresa.activa
                          ? <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium bg-emerald-400/10 px-2 py-0.5 rounded-full"><CheckCircle2 className="w-3 h-3" />Activa</span>
                          : <span className="flex items-center gap-1 text-[10px] text-red-400 font-medium bg-red-400/10 px-2 py-0.5 rounded-full"><XCircle className="w-3 h-3" />Inactiva</span>
                        }
                      </div>
                      {empresa.descripcion && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{empresa.descripcion}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        Desde {new Date(empresa.createdAt).toLocaleDateString("es-CO")}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                    <Button variant="secondary" size="sm" className="flex-1 gap-1.5" onClick={() => abrirEditar(empresa)}>
                      <Pencil className="w-3.5 h-3.5" /> Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" className="gap-1.5 bg-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar {empresa.nombre}?</AlertDialogTitle>
                          <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteEmpresa(empresa.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar Empresa" : "Nueva Empresa"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Nombre de la empresa *</Label>
              <Input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ej: Tech Solutions SAS" />
            </div>
            <div className="space-y-1.5">
              <Label>Descripción</Label>
              <Textarea value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))} placeholder="Descripción breve de la empresa..." rows={3} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-card">
              <div>
                <p className="text-sm font-medium">Estado</p>
                <p className="text-xs text-muted-foreground">{form.activa ? "Empresa activa" : "Empresa inactiva"}</p>
              </div>
              <Switch checked={form.activa} onCheckedChange={v => setForm(f => ({ ...f, activa: v }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={guardar} disabled={!form.nombre.trim()}>{editando ? "Guardar cambios" : "Crear empresa"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
