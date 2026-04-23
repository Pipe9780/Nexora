import { useState, useEffect, useCallback } from "react";

export interface Registro {
  fecha: string;
  inicio: string;
  fin: string;
  dinero: number;
  moneda: "USD" | "COP";
}

export function useRegistros() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [inicioQuincena, setInicioQuincenaState] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [ultimoGuardado, setUltimoGuardado] = useState<Date | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("registros");
      if (stored) {
        setRegistros(JSON.parse(stored));
      }
      const storedQuincena = localStorage.getItem("inicioQuincena");
      if (storedQuincena) {
        setInicioQuincenaState(storedQuincena);
      }
    } catch (e) {
      console.error("Error al cargar datos guardados:", e);
    }
    setIsLoaded(true);
  }, []);

  const saveRegistros = useCallback((newRegistros: Registro[]) => {
    setRegistros(newRegistros);
    try {
      localStorage.setItem("registros", JSON.stringify(newRegistros));
      setUltimoGuardado(new Date());
    } catch (e) {
      console.error("Error al guardar datos:", e);
    }
  }, []);

  const addRegistro = useCallback((registro: Registro) => {
    setRegistros((prev) => {
      const updated = [...prev, registro];
      try {
        localStorage.setItem("registros", JSON.stringify(updated));
        setUltimoGuardado(new Date());
      } catch (e) {
        console.error("Error al guardar:", e);
      }
      return updated;
    });
  }, []);

  const updateRegistro = useCallback((index: number, registro: Registro) => {
    setRegistros((prev) => {
      const updated = [...prev];
      updated[index] = registro;
      try {
        localStorage.setItem("registros", JSON.stringify(updated));
        setUltimoGuardado(new Date());
      } catch (e) {
        console.error("Error al guardar:", e);
      }
      return updated;
    });
  }, []);

  const deleteRegistro = useCallback((index: number) => {
    setRegistros((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      try {
        localStorage.setItem("registros", JSON.stringify(updated));
        setUltimoGuardado(new Date());
      } catch (e) {
        console.error("Error al guardar:", e);
      }
      return updated;
    });
  }, []);

  const setInicioQuincena = useCallback((fecha: string) => {
    setInicioQuincenaState(fecha);
    localStorage.setItem("inicioQuincena", fecha);
  }, []);

  return {
    registros,
    isLoaded,
    addRegistro,
    updateRegistro,
    deleteRegistro,
    inicioQuincena,
    setInicioQuincena,
    ultimoGuardado,
  };
}
