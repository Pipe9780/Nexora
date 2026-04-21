# Mi Organizador de Trabajo — Guía para VS Code

## Lo que contiene este proyecto

- `artifacts/organizador-trabajo/` — App React (frontend, toda la UI)
- `artifacts/api-server/` — Servidor Express (tasa de cambio en vivo)
- `packages/` — Tipos y esquemas compartidos
- `pnpm-workspace.yaml` — Configuración del monorepo

## Requisitos previos

1. Instalar **Node.js 20+** desde https://nodejs.org
2. Instalar **pnpm** (gestor de paquetes):
   ```
   npm install -g pnpm
   ```

## Pasos para arrancar en VS Code

1. Abrir la carpeta del proyecto en VS Code
2. Abrir la terminal integrada (`Ctrl + ` ` o Terminal > New Terminal`)
3. Instalar todas las dependencias (solo la primera vez):
   ```
   pnpm install
   ```
4. Iniciar el servidor de la tasa de cambio:
   ```
   pnpm --filter @workspace/api-server run dev
   ```
5. En otra pestaña de terminal, iniciar la app web:
   ```
   pnpm --filter @workspace/organizador-trabajo run dev
   ```
6. Abrir en el navegador: **http://localhost:20757** (o el puerto que muestre la terminal)

## Notas importantes

- Todos tus datos se guardan en **localStorage** del navegador (no hay base de datos).
- Si cambiás de navegador o dispositivo, los datos no se transfieren automáticamente.
- La tasa USD/COP se obtiene en tiempo real de una API pública gratuita.
- El puerto del frontend puede variar; fijate en la terminal, busca la línea `Local: http://localhost:XXXX`.

## Estructura de archivos clave

```
artifacts/
  organizador-trabajo/
    src/
      pages/Home.tsx          ← Página principal (formulario + historial + resumen)
      components/
        StatsSection.tsx      ← Gráficas y estadísticas
        TasaDolarWidget.tsx   ← Widget TRM en vivo
      hooks/
        use-registros.ts      ← Lógica de datos en localStorage
        use-tasa-dolar.ts     ← Hook para la tasa de cambio
      index.css               ← Estilos globales (tema oscuro)
  api-server/
    src/
      routes/
        tasa-dolar.ts         ← Endpoint proxy para la tasa USD/COP
```
