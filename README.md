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

Set these in Vercel → Project → Settings → Environment Variables, then redeploy:

| Variable | Value |
|---|---|
| VITE_API_BASE_URL | https://smart-health-backend-1av1.onrender.com/api |
| VITE_GRAPHQL_URL | https://smart-health-backend-1av1.onrender.com/api/graphql |
| VITE_WS_URL | https://smart-health-backend-1av1.onrender.com |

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
