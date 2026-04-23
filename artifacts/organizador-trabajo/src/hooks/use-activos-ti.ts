import { useState, useEffect, useCallback } from "react";

export type EstadoActivo = "en_stock" | "asignado" | "en_reparacion" | "dado_de_baja";

export interface ActivoTI {
  id: string;
  serial: string;
  tipo: string;
  hostname: string;
  marca: string;
  modelo: string;
  empresaId: string;
  estado: EstadoActivo;
  usuarioAsignado: string;
  fechaAdquisicion: string;
  notas: string;
  createdAt: string;
}

export function useActivosTI() {
  const [activos, setActivos] = useState<ActivoTI[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("activosTI");
      if (stored) setActivos(JSON.parse(stored));
    } catch { /* ignore */ }
    setIsLoaded(true);
  }, []);

  const addActivo = useCallback((data: Omit<ActivoTI, "id" | "createdAt">) => {
    setActivos(prev => {
      const updated = [...prev, { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }];
      localStorage.setItem("activosTI", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateActivo = useCallback((id: string, data: Partial<ActivoTI>) => {
    setActivos(prev => {
      const updated = prev.map(a => a.id === id ? { ...a, ...data } : a);
      localStorage.setItem("activosTI", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteActivo = useCallback((id: string) => {
    setActivos(prev => {
      const updated = prev.filter(a => a.id !== id);
      localStorage.setItem("activosTI", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { activos, isLoaded, addActivo, updateActivo, deleteActivo };
}
