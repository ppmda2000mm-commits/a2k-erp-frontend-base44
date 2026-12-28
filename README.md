# A2000 ERP — Supplier Management Redesign

React + TypeScript + Vite frontend micro-frontend for **A2000 ERP** (A2000 Solutions Myanmar), embedded inside the existing ASP.NET MVC application. This project is dedicated to the **Supplier Management** redesign.

## Project identity

- Repository: `ppmda2000mm-commits/a2k-erp-frontend-base44`
- Stable branch: `main`
- Supplier Maintenance working branch: `supplier-maintenance-redesign`
- Each future Supplier Management section is handled separately, with its own working branch and Base44 task.

## Scope

- Supplier Management
  - Supplier Maintenance
    - Supplier listing page
    - Add Supplier page
  - Future Supplier Management sections

### Module boundaries

Credit Invoice is an independent A2000 ERP module assigned to another developer. It is **not** part of Supplier Management and is not a dependency of it. Do not modify or redesign Credit Invoice as part of Supplier Management work. Its earlier visual direction is used only as a design reference.

Shared UI primitives, Theme 3 layout components, host services and utilities are retained because Supplier Maintenance uses them. Credit Invoice routes remain available in the existing app shell for that module, while the project root opens Supplier Maintenance.

## Routes

Routing uses `createHashRouter` for compatibility with the MVC host.

| Route | Page |
| --- | --- |
| `/` | Redirects to `/feature/supplier-maintenance` |
| `/feature/supplier-maintenance` | Supplier Maintenance listing |
| `/feature/supplier-maintenance/create` | Add Supplier (route preserved; form pending separate task) |
| `*` (unknown routes) | Redirects to `/feature/supplier-maintenance` |

Supplier route paths and shared breadcrumb labels live in `src/features/supplier-maintenance/routes.ts`.

## Host integration

The frontend stays compatible with the existing A2000 ERP host:

- Embedded iframe and `postMessage` session bridge (`src/services/common`, `src/utils/mvc-bridge.ts`)
- MVC session monitoring (`monitorMvcSession` in `src/main.tsx`)
- `/new-api` proxy target configured through Vite environment variables
- Production base path `/A2000Frontend/` and IIS `public/web.config`
- Redux Toolkit / RTK Query infrastructure under `src/app` and `src/services`

## Development

```bash
npm install
npm run dev
npm run build
npm run lint
```

Environment values live in `.env.development` and `.env.production` (`VITE_MVC_ORIGIN`, `VITE_NEW_API_BASE_URL`, `VITE_NEW_API_PROXY_TARGET`).

## Supplier Maintenance prototype notes

- The listing uses local mock supplier data with frontend-only filtering and pagination; no backend API contract is changed.
- Host-dependent actions (Change Audit Trail, Export Excel, Add To Shortcut) show an unavailable-in-preview notice until wired to the ERP host.
