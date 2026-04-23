import { useState, useEffect, useCallback } from "react";

export interface Empresa {
  id: string;
  nombre: string;
  iniciales: string;
  color: string;
  descripcion: string;
  activa: boolean;
  logo?: string;
  createdAt: string;
}

const COLORS = ["#7C3AED","#8b5cf6","#6d28d9","#a78bfa","#5b21b6","#4c1d95","#7c3aed","#c4b5fd"];

export function useEmpresas() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("empresas");
      if (stored) setEmpresas(JSON.parse(stored));
    } catch { /* ignore */ }
    setIsLoaded(true);
  }, []);

  const save = useCallback((list: Empresa[]) => {
    setEmpresas(list);
    localStorage.setItem("empresas", JSON.stringify(list));
  }, []);

  const addEmpresa = useCallback((data: Omit<Empresa, "id" | "createdAt" | "iniciales" | "color">, idx?: number) => {
    const iniciales = data.nombre.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const color = COLORS[idx !== undefined ? idx % COLORS.length : Math.floor(Math.random() * COLORS.length)];
    const nueva: Empresa = { ...data, id: crypto.randomUUID(), iniciales, color, createdAt: new Date().toISOString() };
    setEmpresas(prev => {
      const updated = [...prev, nueva];
      localStorage.setItem("empresas", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateEmpresa = useCallback((id: string, data: Partial<Empresa>) => {
    setEmpresas(prev => {
      const updated = prev.map(e => e.id === id ? {
        ...e,
        ...data,
        iniciales: data.nombre ? data.nombre.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : e.iniciales
      } : e);
      localStorage.setItem("empresas", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteEmpresa = useCallback((id: string) => {
    setEmpresas(prev => {
      const updated = prev.filter(e => e.id !== id);
      localStorage.setItem("empresas", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { empresas, isLoaded, addEmpresa, updateEmpresa, deleteEmpresa, save };
}
