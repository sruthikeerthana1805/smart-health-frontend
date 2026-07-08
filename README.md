# Smart Health Command Center — Frontend

Full frontend for the Smart Health Hackathon backend. Every page listed below
is wired to a real backend endpoint (REST, GraphQL, or Socket.io) — nothing
is a mock or placeholder.

## Stack

React 19 - Vite - TypeScript - Tailwind CSS v4 - shadcn/ui (hand-authored,
see note below) - React Router v6 (data router) - TanStack Query v5 - Axios -
Recharts - Framer Motion - Lucide Icons - Socket.io-client

## Getting started

```bash
npm install
cp .env.example .env   # point at your running backend
npm run dev
```

Requires the backend running (Postgres + Mongo + Redis + the Express/GraphQL
server from `src/index.ts`) and seeded (`npx prisma db seed` in the backend
repo) so `PHC-GOVERNORPET` / `CHC-VIJAYAWADA` and their demo data exist.

## Deployment (Vercel)

Live URL: https://<your-vercel-app>.vercel.app

Set these in Vercel → Project → Settings → Environment Variables (fill in your own values, then redeploy):

| Variable | Description |
|---|---|
| VITE_API_BASE_URL | Your Render backend URL + `/api` |
| VITE_GRAPHQL_URL | Your Render backend URL + `/api/graphql` |
| VITE_WS_URL | Your Render backend URL (no path) |

After changing env vars, redeploy with "Use existing Build Cache" unchecked.

## Why shadcn's CLI wasn't used

`npx shadcn init` fetches its templates from `ui.shadcn.com`, which isn't on
this environment's allowed network list (only npm registries are). So the
primitives in `src/components/ui/` (Button, Card, Badge, Separator, Skeleton,
Tooltip, ScrollArea, Tabs) are hand-authored using the same approach shadcn
generates — Radix primitives + `class-variance-authority` + `tailwind-merge`
— and `components.json` is in place so the real CLI will work normally if
you run it yourself with network access (e.g. `npx shadcn add dialog`).

## Design system

Deliberately not the default AI-dashboard look (no cream/terracotta, no
dark-mode-with-neon-green SaaS template):

- **Palette** — deep clinical teal-ink primary (`--color-primary-900`),
  burnt amber for alerts (`--color-amber-700`, used instead of stock red for
  low-stock/critical states), muted forest green for success, cool
  near-white canvas. Chart series use a fixed small set (teal/amber/indigo/
  clay/slate), not a rainbow palette.
- **Type** — Fraunces (serif) for section titles and the wordmark, Inter for
  UI/body, IBM Plex Mono for IDs and data readouts (visit IDs, drug IDs,
  QR/Aadhaar hashes).
- **Signature element** — `PulseStatus` (a heartbeat-waveform SVG) stands in
  for the websocket connection indicator in the topbar, instead of a
  generic colored dot or a stethoscope icon.
- All tokens live in `src/index.css` under `@theme` (Tailwind v4's CSS-first
  config — there is no `tailwind.config.js`).

## Folder structure
src/
api/            Axios client + one module per backend route group
components/
ui/           Hand-authored shadcn-style primitives
layout/       Sidebar, Topbar, DashboardLayout
shared/       PulseStatus, ComingSoon
lib/            queryClient, socket.ts (socket.io hook), navConfig, utils
pages/          One file per route — Overview, Registration, Beds,
Doctor Queue, Pharmacy Queue, Inventory, Forecast, Staff
(all wired to real endpoints)
routes/         router.tsx — React Router data router config
store/          session.tsx — facility/role selection (see below)
types/          models.ts (Prisma/Mongoose mirror) + api.ts (endpoint DTOs)
## Mapping to the backend (verified against the actual code, not assumed)

| Domain | Backend routes | Frontend module |
|---|---|---|
| Registration & visit status | `POST /api/visits/register`, `GET /api/visits/status/:aadhaar_number`, `GET /api/visits/active/:facilityId` | `src/api/visits.ts` |
| Diagnosis | `PUT /api/visits/:id/diagnose`, `PUT /api/visits/by-aadhaar/:aadhaar_number/diagnose` | `src/api/visits.ts` |
| Dispensing | `POST /api/visits/:id/dispense`, `POST /api/visits/by-aadhaar/:aadhaar_number/dispense` | `src/api/visits.ts` |
| Doctor/pharmacy queue | `GET /api/queue/{doctor,pharmacy}/:facilityId/next`, `POST .../skip` | `src/api/queue.ts` |
| Inventory | `GET /api/inventory/:facilityId`, `/drug/:drugId`, `/drug/:drugId/batches`, `/history/:aadhaar_number` | `src/api/inventory.ts` |
| Beds | `POST /api/beds/:qrCodeHash/{assign,release}`, `GET /api/beds/by-aadhaar/:aadhaar_number` | `src/api/beds-staff.ts` |
| Staff | `POST /api/staff/:id/{login,logout,geofence-ping}` | `src/api/beds-staff.ts` |
| Forecast | `GET /api/forecast/:facilityId/:drugId` (Gemini-backed, moving-average fallback) | `src/api/forecast-summary.ts` |
| Summary | `GET /api/summary/:facilityId` | `src/api/forecast-summary.ts` |
| Facility dashboard | GraphQL `facilityDashboard(facilityId)` at `/api/graphql` | `src/api/graphql.ts` |
| Live updates | Socket.io room `facility:{id}`: `queue_update`, `inventory_update`, `bed_update`, `staff_update`, `staff_absent_alert` | `src/lib/socket.ts` |

### Two real gaps in the backend, handled deliberately (not glossed over)

1. **No authentication.** No login route, no JWT, no user table. The
   role/facility picker on `/` (`RoleSelectPage.tsx`) is a frontend-only
   convention persisted to `localStorage` and sent as `x-facility-id` /
   `x-user-role` headers — the backend doesn't currently read these headers,
   so they're inert until/unless the backend adds real auth.
2. **No "list all beds" or "list all staff" endpoint.** Only aggregate
   counts (via GraphQL `beds { totalBeds, occupiedBeds, availableBeds }` and
   `doctorsPresent`/`doctorsTotal`) or single-record actions (assign/release
   a bed by QR hash, login/logout a specific doctor ID) exist. The Beds and
   Staff pages will be QR/ID-driven action panels with a summary tile, not a
   browsable grid or named roster — building a full bed map or staff
   directory would require backend changes, which are out of scope here.

## Page-by-page notes

- **Overview** — Admin sees the GraphQL `facilityDashboard` (queues, beds,
  doctor presence, inventory list). Other roles see the lighter REST
  `/api/summary/:facilityId`.
- **Registration** (Nurse) — check status by Aadhaar, register a new visit,
  see the live active-visits list.
- **Bed Assignment** (Nurse) — assign/release by QR hash, look up a
  patient's bed by Aadhaar. No bed grid (see gap #2 above).
- **Doctor Queue** — pull next patient, record symptoms/prescription/
  referral, or skip.
- **Pharmacy Queue** — pull next patient, view their prescription, dispense
  or skip.
- **Inventory** — stock levels, expandable batch detail per drug, add new
  batches, dispense-history lookup by Aadhaar.
- **Forecast** — enter a drug ID, see current stock vs. projected 7/30-day
  usage (Recharts bar chart) plus the backend's AI-generated insight text.
- **Staff** — check a doctor in/out, send a geofence ping, see aggregate
  presence counts. No named roster (see gap #2 above).

Live socket events (`queue_update`, `inventory_update`, `bed_update`,
`staff_update`) trigger background refetches via `useLiveFacilityRefresh`,
so Overview/Inventory numbers update without a manual reload.
