import { useState, useEffect, useCallback } from "react";

export interface Producto {
  id: string;
  nombre: string;
  sku: string;
  categoria: string;
  precio: number;
  costo: number;
  stock: number;
  stockMinimo: number;
  proveedor: string;
  empresaId: string;
  activo: boolean;
  createdAt: string;
}

export function useProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("productos");
      if (stored) setProductos(JSON.parse(stored));
    } catch { /* ignore */ }
    setIsLoaded(true);
  }, []);

  const addProducto = useCallback((data: Omit<Producto, "id" | "createdAt">) => {
    setProductos(prev => {
      const updated = [...prev, { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }];
      localStorage.setItem("productos", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProducto = useCallback((id: string, data: Partial<Producto>) => {
    setProductos(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...data } : p);
      localStorage.setItem("productos", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProducto = useCallback((id: string) => {
    setProductos(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem("productos", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { productos, isLoaded, addProducto, updateProducto, deleteProducto };
}
