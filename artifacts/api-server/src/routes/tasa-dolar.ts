import { Router, type IRouter } from "express";

const router: IRouter = Router();

function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

router.get("/tasa-dolar", async (_req, res) => {
  try {
    const days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(formatDate(d));
    }

    const results = await Promise.allSettled(
      days.map(async (date) => {
        const isToday = date === days[days.length - 1];
        const tag = isToday ? "latest" : date;
        const url = `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${tag}/v1/currencies/usd.min.json`;
        const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = await r.json() as { date: string; usd: Record<string, number> };
        const tasa = data.usd["cop"];
        if (!tasa) throw new Error("COP no encontrado");
        return { fecha: data.date ?? date, tasa };
      })
    );

    const historial = results
      .filter((r): r is PromiseFulfilledResult<{ fecha: string; tasa: number }> => r.status === "fulfilled")
      .map((r) => r.value);

    if (historial.length === 0) {
      return res.status(503).json({ error: "No se pudo obtener la tasa de cambio" });
    }

    res.json({ rates: historial });
  } catch (err) {
    console.error("Error al obtener TRM:", err);
    res.status(500).json({ error: "Error interno al obtener la tasa" });
  }
});

export default router;
