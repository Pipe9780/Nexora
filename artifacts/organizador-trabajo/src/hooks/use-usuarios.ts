import { useState, useEffect, useCallback } from "react";

export interface Usuario {
  id: string;
  nombre: string;
  celular: string;
  correo: string;
  rol: string;
  empresaId: string;
  estado: "activo" | "inactivo";
  createdAt: string;
}

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("usuarios");
      if (stored) setUsuarios(JSON.parse(stored));
    } catch { /* ignore */ }
    setIsLoaded(true);
  }, []);

  const addUsuario = useCallback((data: Omit<Usuario, "id" | "createdAt">) => {
    setUsuarios(prev => {
      const updated = [...prev, { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }];
      localStorage.setItem("usuarios", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateUsuario = useCallback((id: string, data: Partial<Usuario>) => {
    setUsuarios(prev => {
      const updated = prev.map(u => u.id === id ? { ...u, ...data } : u);
      localStorage.setItem("usuarios", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteUsuario = useCallback((id: string) => {
    setUsuarios(prev => {
      const updated = prev.filter(u => u.id !== id);
      localStorage.setItem("usuarios", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { usuarios, isLoaded, addUsuario, updateUsuario, deleteUsuario };
}
