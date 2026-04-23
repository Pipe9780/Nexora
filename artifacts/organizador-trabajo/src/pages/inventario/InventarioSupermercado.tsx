import { useState, useMemo } from "react";
import { useProductos, Producto } from "@/hooks/use-productos";
import { useEmpresas } from "@/hooks/use-empresas";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, ShoppingCart, AlertTriangle, Download, Package } from "lucide-react";

const CATEGORIAS = ["Lácteos","Carnes","Frutas y Verduras","Panadería","Bebidas","Snacks","Limpieza","Higiene Personal","Granos y Cereales","Congelados","Licores","Mascotas","Electrónica","Ropa","Otro"];

const FORM_EMPTY: Omit<Producto, "id" | "createdAt"> = {
  nombre: "", sku: "", categoria: "", precio: 0, costo: 0,
  stock: 0, stockMinimo: 5, proveedor: "", empresaId: "", activo: true,
};

function exportarCSV(productos: Producto[], empresas: ReturnType<typeof useEmpresas>["empresas"]) {
  const headers = ["SKU","Nombre","Categoría","Precio","Costo","Stock","Stock Mínimo","Proveedor","Empresa","Estado"];
  const rows = productos.map(p => [
    p.sku, p.nombre, p.categoria,
    p.precio.toLocaleString("es-CO"),
    p.costo.toLocaleString("es-CO"),
    p.stock, p.stockMinimo, p.proveedor,
    empresas.find(e => e.id === p.empresaId)?.nombre ?? "",
    p.activo ? "Activo" : "Inactivo"
  ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "inventario_productos.csv"; a.click();
  URL.revokeObjectURL(url);
}

export default function InventarioSupermercado() {
  const { productos, isLoaded, addProducto, updateProducto, deleteProducto } = useProductos();
  const { empresas } = useEmpresas();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [form, setForm] = useState(FORM_EMPTY);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroEmpresa, setFiltroEmpresa] = useState("todas");

  const abrirNuevo = () => { setEditando(null); setForm(FORM_EMPTY); setDialogOpen(true); };
  const abrirEditar = (p: Producto) => {
    setEditando(p);
    const { id: _id, createdAt: _c, ...rest } = p;
    setForm(rest);
    setDialogOpen(true);
  };

  const guardar = () => {
    if (!form.nombre.trim()) return;
    if (editando) updateProducto(editando.id, form);
    else addProducto(form);
    setDialogOpen(false);
  };

  const filtrados = useMemo(() => productos.filter(p => {
    const q = busqueda.toLowerCase();
    const matchQ = !q || [p.nombre, p.sku, p.categoria, p.proveedor].some(v => v.toLowerCase().includes(q));
    const matchC = filtroCategoria === "todas" || p.categoria === filtroCategoria;
    const matchE = filtroEmpresa === "todas" || p.empresaId === filtroEmpresa;
    return matchQ && matchC && matchE;
  }), [productos, busqueda, filtroCategoria, filtroEmpresa]);

  const stockBajo = productos.filter(p => p.stock <= p.stockMinimo && p.activo).length;
  const valorInventario = productos.filter(p => p.activo).reduce((acc, p) => acc + p.precio * p.stock, 0);
  const categorias = [...new Set(productos.map(p => p.categoria).filter(Boolean))];

  if (!isLoaded) return null;

  return (
    <div className="min-h-[100dvh] bg-background">
      <Navbar titulo="Inventario de Productos" subtitulo={`${productos.length} producto${productos.length !== 1 ? "s" : ""}`} />
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-5">

        {/* Toolbar */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input placeholder="Buscar por nombre, SKU, categoría..." value={busqueda} onChange={e => setBusqueda(e.target.value)} className="flex-1" />
            <Button onClick={abrirNuevo} className="shrink-0 gap-2"><Plus className="w-4 h-4" />Agregar Producto</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Categoría" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las categorías</SelectItem>
                {categorias.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            {empresas.length > 0 && (
              <Select value={filtroEmpresa} onValueChange={setFiltroEmpresa}>
                <SelectTrigger className="w-48"><SelectValue placeholder="Empresa" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {productos.length > 0 && (
              <Button variant="outline" size="sm" className="gap-1.5 ml-auto" onClick={() => exportarCSV(productos, empresas)}>
                <Download className="w-3.5 h-3.5" />Exportar CSV
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total productos", value: productos.length, color: "text-foreground" },
            { label: "Activos", value: productos.filter(p => p.activo).length, color: "text-emerald-400" },
            { label: "Stock bajo", value: stockBajo, color: stockBajo > 0 ? "text-amber-400" : "text-foreground" },
            { label: "Valor inventario", value: `$${valorInventario.toLocaleString("es-CO")}`, color: "text-blue-400" },
          ].map(s => (
            <Card key={s.label} className="border-white/10">
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                <p className={`text-lg sm:text-xl font-bold truncate ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Alert stock bajo */}
        {stockBajo > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-xl border border-amber-400/30 bg-amber-400/5 text-sm text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {stockBajo} producto{stockBajo !== 1 ? "s" : ""} con stock bajo o agotado. Revisa tu inventario.
          </div>
        )}

        {/* Products table desktop */}
        {filtrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <ShoppingCart className="w-16 h-16 mb-3 text-muted-foreground" />
            <p className="font-medium">{busqueda ? "Sin resultados" : "No hay productos aún"}</p>
            <p className="text-sm text-muted-foreground">Agrega tu primer producto al inventario</p>
          </div>
        ) : (
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-card/60">
                <tr>
                  {["SKU","Nombre","Categoría","Precio","Costo","Stock","Proveedor","Estado","Acciones"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtrados.map(p => (
                  <tr key={p.id} className={`hover:bg-card/30 transition-colors ${!p.activo ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3 font-mono text-xs">{p.sku || "—"}</td>
                    <td className="px-4 py-3 font-medium">{p.nombre}</td>
                    <td className="px-4 py-3 text-xs">{p.categoria || "—"}</td>
                    <td className="px-4 py-3 text-emerald-400 font-medium">${p.precio.toLocaleString("es-CO")}</td>
                    <td className="px-4 py-3 text-muted-foreground">${p.costo.toLocaleString("es-CO")}</td>
                    <td className={`px-4 py-3 font-semibold ${p.stock <= p.stockMinimo ? "text-amber-400" : ""}`}>
                      {p.stock} {p.stock <= p.stockMinimo && <AlertTriangle className="w-3 h-3 inline ml-1" />}
                    </td>
                    <td className="px-4 py-3 text-xs">{p.proveedor || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${p.activo ? "bg-emerald-400/10 text-emerald-400" : "bg-red-400/10 text-red-400"}`}>
                        {p.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => abrirEditar(p)}><Pencil className="w-3 h-3" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>¿Eliminar {p.nombre}?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteProducto(p.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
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
            {filtrados.map(p => (
              <Card key={p.id} className={`border-white/10 ${!p.activo ? "opacity-50" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {p.sku && <span className="font-mono text-[10px] bg-white/5 px-2 py-0.5 rounded">{p.sku}</span>}
                        <span className="font-medium truncate">{p.nombre}</span>
                        {p.stock <= p.stockMinimo && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <div className="flex flex-wrap gap-3 mt-2 text-sm">
                        <span className="text-emerald-400 font-semibold">${p.precio.toLocaleString("es-CO")}</span>
                        <span className="text-muted-foreground">Stock: <span className={p.stock <= p.stockMinimo ? "text-amber-400 font-bold" : ""}>{p.stock}</span></span>
                        {p.categoria && <span className="text-muted-foreground">{p.categoria}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => abrirEditar(p)}><Pencil className="w-3 h-3" /></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3 h-3" /></Button></AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>¿Eliminar {p.nombre}?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteProducto(p.id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editando ? "Editar Producto" : "Nuevo Producto"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label>Nombre del producto *</Label>
                <Input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ej: Leche entera 1L" />
              </div>
              <div className="space-y-1.5">
                <Label>SKU / Código</Label>
                <Input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="Ej: LEC001" />
              </div>
              <div className="space-y-1.5">
                <Label>Categoría</Label>
                <Select value={form.categoria} onValueChange={v => setForm(f => ({ ...f, categoria: v }))}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>{CATEGORIAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Precio de venta ($)</Label>
                <Input type="number" value={form.precio} onChange={e => setForm(f => ({ ...f, precio: Number(e.target.value) }))} min={0} />
              </div>
              <div className="space-y-1.5">
                <Label>Costo ($)</Label>
                <Input type="number" value={form.costo} onChange={e => setForm(f => ({ ...f, costo: Number(e.target.value) }))} min={0} />
              </div>
              <div className="space-y-1.5">
                <Label>Stock actual</Label>
                <Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} min={0} />
              </div>
              <div className="space-y-1.5">
                <Label>Stock mínimo</Label>
                <Input type="number" value={form.stockMinimo} onChange={e => setForm(f => ({ ...f, stockMinimo: Number(e.target.value) }))} min={0} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Proveedor</Label>
                <Input value={form.proveedor} onChange={e => setForm(f => ({ ...f, proveedor: e.target.value }))} placeholder="Nombre del proveedor" />
              </div>
              {empresas.length > 0 && (
                <div className="col-span-2 space-y-1.5">
                  <Label>Empresa / Tienda</Label>
                  <Select value={form.empresaId || "__none"} onValueChange={v => setForm(f => ({ ...f, empresaId: v === "__none" ? "" : v }))}>
                    <SelectTrigger><SelectValue placeholder="Seleccionar empresa..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none">Sin empresa</SelectItem>
                      {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="col-span-2 flex items-center justify-between p-3 rounded-lg border border-white/10 bg-card">
                <div>
                  <p className="text-sm font-medium">Producto activo</p>
                  <p className="text-xs text-muted-foreground">{form.activo ? "Visible en inventario" : "Oculto del inventario"}</p>
                </div>
                <Switch checked={form.activo} onCheckedChange={v => setForm(f => ({ ...f, activo: v }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={guardar} disabled={!form.nombre.trim()}>{editando ? "Guardar cambios" : "Agregar producto"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
