import { useState } from "react";
import { useAuth, Rol } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useEmpresas } from "@/hooks/use-empresas";
import { Plus, Trash2, Shield, User, Crown, Info } from "lucide-react";

const FORM_EMPTY = { nombre: "", email: "", password: "", rol: "user" as Rol, empresaId: "" };

export default function Configuracion() {
  const { user, listUsers, createUser, deleteUser } = useAuth();
  const { empresas } = useEmpresas();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(FORM_EMPTY);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);

  if (!user || user.rol !== "owner") {
    return (
      <div className="min-h-[100dvh] bg-background">
        <Navbar titulo="Configuración" subtitulo="Acceso restringido" />
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
          <Shield className="w-16 h-16 mb-3 text-muted-foreground" />
          <p className="font-medium">Acceso restringido</p>
          <p className="text-sm text-muted-foreground">Solo el OWNER puede acceder a esta sección</p>
        </div>
      </div>
    );
  }

  const systemUsers = listUsers();

  const guardar = () => {
    setError("");
    if (!form.nombre.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Completa todos los campos obligatorios");
      return;
    }
    const result = createUser({
      nombre: form.nombre,
      email: form.email,
      password: form.password,
      rol: form.rol,
      empresaId: form.empresaId || undefined,
    });
    if (!result.ok) {
      setError(result.error ?? "Error al crear usuario");
      return;
    }
    setSuccess("Usuario creado. Ya puede iniciar sesión.");
    setForm(FORM_EMPTY);
    setDialogOpen(false);
    setTimeout(() => { setSuccess(""); setRefresh(r => r + 1); }, 2000);
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Configuración del Sistema" subtitulo="Accesos y seguridad" />
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6">

        {/* Info box */}
        <div className="flex gap-3 p-4 rounded-xl border border-primary/20 bg-primary/5 text-sm">
          <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-primary mb-1">¿Cómo funciona el sistema de usuarios?</p>
            <p className="text-muted-foreground leading-relaxed">
              Aquí gestionas quién puede iniciar sesión en Nexora Manager. Los usuarios con rol <strong className="text-foreground">OWNER</strong> tienen acceso total. 
              Los usuarios con rol <strong className="text-foreground">USER</strong> solo verán los datos de su empresa asignada. 
              Las contraseñas se guardan de forma segura (cifradas) en el navegador. 
              Nadie más puede ver las contraseñas reales.
            </p>
          </div>
        </div>

        {success && (
          <div className="p-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-sm text-emerald-400">
            {success}
          </div>
        )}

        {/* User list */}
        <Card className="border-white/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" /> Usuarios con acceso al sistema
              </CardTitle>
              <Button size="sm" className="gap-1.5" onClick={() => { setForm(FORM_EMPTY); setError(""); setDialogOpen(true); }}>
                <Plus className="w-3.5 h-3.5" /> Nuevo acceso
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3" key={refresh}>
            {systemUsers.map(u => {
              const isMe = u.id === user.id;
              const empresa = empresas.find(e => e.id === u.empresaId);
              return (
                <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-card/40">
                  <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    {u.rol === "owner" ? <Crown className="w-4 h-4 text-primary" /> : <User className="w-4 h-4 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{u.nombre}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest ${u.rol === "owner" ? "bg-primary/20 text-primary" : "bg-white/10 text-muted-foreground"}`}>
                        {u.rol}
                      </span>
                      {isMe && <span className="text-[10px] text-emerald-400 font-medium">← Tú</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{u.email}{empresa ? ` · ${empresa.nombre}` : ""}</p>
                  </div>
                  {!isMe && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive shrink-0">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar acceso de {u.nombre}?</AlertDialogTitle>
                          <AlertDialogDescription>Esta persona ya no podrá iniciar sesión en Nexora Manager.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { deleteUser(u.id); setRefresh(r => r + 1); }} className="bg-destructive text-destructive-foreground">Eliminar acceso</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Storage explanation */}
        <Card className="border-white/10">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Info className="w-4 h-4 text-primary" />Preguntas frecuentes</h3>
            {[
              { q: "¿Dónde se guardan los datos?", a: "En el navegador (localStorage). Los datos son locales, en tu dispositivo." },
              { q: "¿Son seguras las contraseñas?", a: "Sí. Se guardan con cifrado SHA-256. Nadie puede ver la contraseña real, ni siquiera el sistema." },
              { q: "¿Cómo creo usuarios manualmente?", a: "Haz clic en 'Nuevo acceso' en la parte superior de esta página. Asigna nombre, correo, contraseña y rol." },
              { q: "¿Cómo aseguro que mi cuenta sea OWNER?", a: "Tu cuenta (pipe9780@outlook.com) fue configurada automáticamente como OWNER al iniciar la app por primera vez." },
              { q: "¿Cómo cambia un usuario su contraseña?", a: "Elimina el usuario y créalo de nuevo con la nueva contraseña. Función de cambio de contraseña propia vendrá en próxima versión." },
            ].map(item => (
              <div key={item.q} className="space-y-0.5">
                <p className="text-sm font-medium">{item.q}</p>
                <p className="text-xs text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Dialog crear usuario */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crear nuevo acceso</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Nombre completo *</Label>
              <Input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ej: Carlos Gómez" />
            </div>
            <div className="space-y-1.5">
              <Label>Correo electrónico *</Label>
              <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="carlos@empresa.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Contraseña *</Label>
              <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="space-y-1.5">
              <Label>Rol</Label>
              <Select value={form.rol} onValueChange={v => setForm(f => ({ ...f, rol: v as Rol }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">OWNER — Acceso total</SelectItem>
                  <SelectItem value="user">USER — Solo su empresa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {empresas.length > 0 && (
              <div className="space-y-1.5">
                <Label>Empresa asignada {form.rol === "user" ? "(requerida para USER)" : "(opcional)"}</Label>
                <Select value={form.empresaId || "__none"} onValueChange={v => setForm(f => ({ ...f, empresaId: v === "__none" ? "" : v }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar empresa..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">Sin empresa específica</SelectItem>
                    {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            {error && (
              <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">{error}</div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={guardar}>Crear acceso</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
