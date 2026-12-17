# yugo-dashboard-web

The web dashboard for Yugo: administration and fleet operations for public transit.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

[Yugo overview](https://github.com/yugo-org) · [Architecture](https://github.com/yugo-org#architecture) · [Run the platform](https://github.com/yugo-org/yugo-infra)

## What it does

An Angular single-page app used by platform admins, bus organisations, crews and passengers of Yugo, a public transit fare and tracking platform for Kathmandu. Menus and routes are limited by role. All data goes through the [API gateway](https://github.com/yugo-org/yugo-gateway).

```mermaid
flowchart LR
  D[Dashboard] -->|HTTPS / JWT| G[API gateway]
  G --> S[auth, route, routing, trip,<br/>token, wallet, tracking, analytics]
```

## Features

- Dashboard and analytics
- Users, KYC verification, operators, organisations and operator assignments
- Routes, stops, fares and journey planner
- Fleet, tap devices and live tracking on a map
- Trips, offline tickets, wallets, transactions and ledger
- Khalti top-up return page
- English and Nepali translations

Some pages still rely on local mock data (`src/app/core/mock/`).

## Tech stack

Angular (standalone components, signals), spartan-ng, Tailwind CSS, Transloco, TanStack Table, ApexCharts, FullCalendar, Leaflet, Vitest.

## Getting started

Prerequisites: a Node.js version supported by Angular 22, pnpm 11.

```bash
pnpm install
pnpm start      # http://localhost:4200
```

The API address is set in `src/environments/environment.ts` and `environment.production.ts`:

| Key | Value |
|---|---|
| `apiBase` | `<gateway-base-url>` |
| `wsBase` | `<gateway-websocket-url>` |

| Command | Does |
|---|---|
| `pnpm build` | Production build into `dist/` |
| `pnpm test` | Unit tests |
| `pnpm lint` | ESLint |

## Project layout

```
src/app/core/      auth, guards, interceptors, services
src/app/features/  one folder per screen, lazy loaded
src/app/layout/    shell, navigation, header
src/app/shared/    reusable components, data table, models
src/app/libs/      spartan-ng UI components
public/i18n/       translations
```

## Part of Yugo

[github.com/yugo-org](https://github.com/yugo-org)

## License

[MIT](LICENSE)
