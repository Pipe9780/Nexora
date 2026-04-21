import { useState, useEffect } from "react";

export interface TasaInfo {
  tasa: number;
  fecha: string;
  tasaAnterior: number | null;
  historial: { fecha: string; tasa: number }[];
  cargando: boolean;
  error: string | null;
}

const TASA_FALLBACK = 4000;

export function useTasaDolar(): TasaInfo {
  const [tasa, setTasa] = useState<number>(TASA_FALLBACK);
  const [fecha, setFecha] = useState<string>("");
  const [tasaAnterior, setTasaAnterior] = useState<number | null>(null);
  const [historial, setHistorial] = useState<{ fecha: string; tasa: number }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRates() {
      try {
        setCargando(true);
        setError(null);

        const url = `/api/tasa-dolar`;
        const res = await fetch(url);

        if (!res.ok) throw new Error("Error al obtener la tasa");

        const data = await res.json() as { rates: { fecha: string; tasa: number }[] };

        if (!data.rates || data.rates.length === 0) throw new Error("Sin datos disponibles");

        const hist = data.rates.sort((a, b) => a.fecha.localeCompare(b.fecha));

        const ultima = hist[hist.length - 1];
        const penultima = hist.length > 1 ? hist[hist.length - 2] : null;

        setTasa(ultima.tasa);
        setFecha(ultima.fecha);
        setTasaAnterior(penultima ? penultima.tasa : null);
        setHistorial(hist.slice(-7));
      } catch (err) {
        setError("No se pudo obtener la TRM. Usando tasa de referencia.");
        setTasa(TASA_FALLBACK);
      } finally {
        setCargando(false);
      }
    }

    fetchRates();
  }, []);

  return { tasa, fecha, tasaAnterior, historial, cargando, error };
}
