# Nexora Manager

## Overview

Plataforma SaaS de gestión empresarial para freelancers. Módulos: finanzas de trabajo, empresas, usuarios, inventario TI, inventario de productos. pnpm workspace monorepo usando TypeScript.

## Credenciales iniciales de acceso
- **Email**: pipe9780@outlook.com
- **Contraseña**: Nexora2024
- **Rol**: OWNER (acceso total)

## Marca
- **Producto**: Nexora Manager  
- **Slogan**: Organiza. Gestiona. Crece.
- **Color principal**: #7C3AED (morado)
- **Logo**: artifacts/organizador-trabajo/public/nexora-logo.png

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Mi Organizador de Trabajo (`artifacts/organizador-trabajo`)
- React + Vite frontend. Dark navy theme. All data in localStorage (no DB).
- Features: log work sessions (date, start/end time, earnings in USD/COP), history with edit/delete, financial summary (today/week/quincena), stats with bar chart, morning vs afternoon comparison.
- Live USD→COP exchange rate via backend proxy (`/api/tasa-dolar`), sourced from `@fawazahmed0/currency-api` on jsDelivr CDN.
- localStorage keys: `registros` (array of Registro), `inicioQuincena` (date string).

### API Server (`artifacts/api-server`)
- Express 5 backend. Mounted at `/api`.
- Routes: `GET /api/healthz`, `GET /api/tasa-dolar` (proxies exchange rate from fawazahmed0 CDN, returns 7-day history).
- Vite frontend proxies `/api` → `localhost:8080`.
