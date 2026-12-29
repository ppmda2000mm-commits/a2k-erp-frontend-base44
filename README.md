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

This branch is dedicated to Supplier Management and its related purchasing functionality. Sales and Credit Invoice modules are not part of this branch. Shared UI primitives, Theme 3 layout components, host services and utilities are retained because Supplier Maintenance uses them.

## Routes

Routing uses `createHashRouter` for compatibility with the MVC host.

| Route | Page |
| --- | --- |
| `/` | Redirects to `/purchase/supplier-maintenance` |
| `/purchase/supplier-maintenance` | Supplier Maintenance listing |
| `/purchase/supplier-maintenance/create` | Add Supplier Detail form |
| `/purchase/supplier-maintenance/:id` | Edit Supplier Detail form |
| `*` (unknown routes) | Redirects to `/purchase/supplier-maintenance` |

Supplier route paths and shared breadcrumb labels live in `src/purchase/supplier-maintenance/routes.ts`. Supplier Management feature code lives under `src/purchase/`.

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
- The Add/Edit Supplier page shares one Detail form: `Add` opens empty defaults and clicking a listing row opens that supplier's mock record. Save and Delete only show preview notices; nothing is persisted.
- Detail form selection fields use frontend-only mock options in `src/purchase/supplier-maintenance/data/supplier-form-options.ts` and display code + name together.
- The listing defaults to 10 rows per page; the Detail, Price & Location, Discount Group, Department, Remarks, Bank Information and Tax Info tabs are redesigned.
- Tax Info uses frontend-only mock Tax Type, Tax and Industry Classification Code options in `src/purchase/supplier-maintenance/data/tax-info-options.ts` (Code + Name searchable, clearable dropdowns) and mock supplier values in `tax-info-mock-data.ts`. New suppliers start with the illustrative defaults; the Peppol ID `Retrieve ID` button only shows mock feedback and adds a clearly dummy ID when the field is empty (no Peppol or external API calls). Tax Info state is kept when switching tabs.
- Remarks uses a compact contentEditable rich-text editor (bold, italic, underline, bulleted/numbered lists, alignment) and Bank Information uses a two-column label/input form with blank initial values; both keep their content when switching tabs and do not save to a backend.
- Price & Location uses frontend-only mock locations, products, groups and pricing in `src/purchase/supplier-maintenance/data/price-location-options.ts` and `price-location-mock-data.ts`. Locations support multiple entries with one default; product search matches code, subcode, alias code and name; Excel buttons show preview-only notices; Price & Location state is preserved when switching tabs. New suppliers start with empty Price & Location data and existing suppliers load mock records.
- Department uses two frontend-only mock records (HQ, Office) from `src/purchase/supplier-maintenance/data/department-mock-data.ts`. The 11-column table supports inline row editing (Save/Cancel), delete with confirmation, a bottom quick-add row with required Department validation, and a single Default Department that updates when adding or editing rows. Department state is kept when switching tabs.
- Both pages share the visual hierarchy tokens in `src/index.css` (section header, section surface, page header surface, active tab, table header text and field label colors). Page titles, section headers with accent bars, tinted form/filter surfaces, active tab backgrounds and table header contrast are applied through the shared `Theme3PageHeader`, `Tabs`, `Table`, `FieldLabel`, `SupplierFormSection` and `DataTablePagination` components.
- Discount Group uses frontend-only mock IM Group and Round options in `src/purchase/supplier-maintenance/data/discount-group-options.ts`. The enable checkbox is unchecked by default and only disables the entry controls; rows start empty, are added from the inline entry row (select an IM Group, then press Enter or use the row's add button) and are kept when switching tabs.
