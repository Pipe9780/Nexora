import { useState, useEffect } from "react";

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
      console.error("Failed to load from localStorage", e);
    }
    setIsLoaded(true);
  }, []);

  const saveRegistros = (newRegistros: Registro[]) => {
    setRegistros(newRegistros);
    localStorage.setItem("registros", JSON.stringify(newRegistros));
  };

  const addRegistro = (registro: Registro) => {
    saveRegistros([...registros, registro]);
  };

  const updateRegistro = (index: number, registro: Registro) => {
    const newRegistros = [...registros];
    newRegistros[index] = registro;
    saveRegistros(newRegistros);
  };

  const deleteRegistro = (index: number) => {
    const newRegistros = [...registros];
    newRegistros.splice(index, 1);
    saveRegistros(newRegistros);
  };

  const setInicioQuincena = (fecha: string) => {
    setInicioQuincenaState(fecha);
    localStorage.setItem("inicioQuincena", fecha);
  };

  return {
    registros,
    isLoaded,
    addRegistro,
    updateRegistro,
    deleteRegistro,
    inicioQuincena,
    setInicioQuincena,
  };
}
