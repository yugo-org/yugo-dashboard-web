# Yugo Dashboard

A production-ready Angular 20 dashboard application for a smart public transit platform operating in Kathmandu, Nepal. This dashboard serves two personas: **Super Admin** (platform-wide control) and **Operator** (bus company managing their fleet, drivers, and routes).

## Overview

**Yugo Dashboard** (`dashboard.yugo.online`) is built with modern Angular best practices and provides a comprehensive suite of tools for managing public transit operations, from user management and route planning to fleet monitoring and transaction tracking.

## Tech Stack

- **Angular 20** — Standalone components only, no NgModules
- **Angular Signals** — Reactive state management using `signal()`, `computed()`, `effect()`
- **TypeScript** — Strict mode enabled
- **Tailwind CSS 3** — Utility-first styling with custom design tokens
- **RxJS** — For async operations and WebSocket streams
- **Angular Material 3** — UI components (planned integration)

## Key Features

### ✅ Implemented

1. **Authentication System**
   - Login page with email/password authentication
   - JWT token management with sessionStorage
   - Role-based access control (Super Admin, Operator)
   - Auth guards for protected routes

2. **Dashboard Module**
   - Real-time stat cards (Total Users, Active Trips, Wallet Volume, Active Buses)
   - Revenue trends chart (7D/30D/90D views)
   - Trip breakdown visualization (by user type)
   - Recent trips activity feed with status badges

3. **Layout Components**
   - Responsive sidebar navigation with role-based menu
   - Dynamic header with page titles
   - Mobile-friendly collapsible navigation

4. **Shared Components**
   - `YugoStatCardComponent` — Metric display with trends
   - `YugoStatusBadgeComponent` — Semantic status indicators
   - `YugoAvatarComponent` — User initials circles
   - `YugoEmptyStateComponent` — Contextual empty states

5. **Design System**
   - Complete color token system (primary, accent, semantic, chart colors)
   - Consistent typography scale (Display, Heading, Subhead, Body, Caption, Mono)
   - Utility CSS classes for cards, buttons, inputs, badges

### 🚧 Placeholder Modules (Ready for Implementation)

- **Users** — User management (SUPER_ADMIN only)
- **Operators** — Bus company management (SUPER_ADMIN only)
- **Routes & Stops** — Route planning and stop management
- **Fare Management** — Pricing rules and discount tiers
- **Transactions** — Payment and wallet history
- **Fleet Monitoring** — Real-time GPS tracking (MapLibre GL JS)
- **Conductors** — Conductor profile and trip management
- **Evaluation** — ETA accuracy, journey validation, GPS delivery metrics
- **Audit Logs** — Immutable trip audit trail
- **Settings** — User and system preferences

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── guards/          # Auth guards (authGuard, superAdminGuard)
│   │   ├── interceptors/    # HTTP interceptors (JWT auth)
│   │   ├── models/          # TypeScript interfaces
│   │   ├── services/        # AuthService, WebSocketService, etc
│   │   └── mock-data.ts     # Realistic development data
│   ├── layout/
│   │   ├── shell/           # AppShellComponent (main layout)
│   │   ├── sidebar/         # Navigation sidebar
│   │   └── header/          # Page header with breadcrumbs
│   ├── shared/
│   │   └── components/      # Reusable UI components
│   ├── features/            # Lazy-loaded feature modules
│   │   ├── auth/            # Login page
│   │   ├── dashboard/       # Main dashboard
│   │   ├── users/
│   │   ├── operators/
│   │   ├── routes/
│   │   ├── fares/
│   │   ├── transactions/
│   │   ├── fleet/
│   │   ├── conductors/
│   │   ├── evaluation/
│   │   ├── audit/
│   │   └── settings/
│   ├── app.config.ts        # Application configuration
│   ├── app.routes.ts        # Root routing
│   └── app.ts               # Root component
├── environments/            # Environment configurations
├── styles.css              # Global styles and design tokens
└── index.html              # HTML entry point

```

## Design Tokens

### Color System
```css
--yugo-primary: #5B21B6              /* Brand purple */
--yugo-accent: #F5C518               /* Accent yellow */
--yugo-sidebar-bg: #1A0B3B           /* Dark sidebar */
--yugo-success: #0F766E              /* Success teal */
--yugo-error: #DC2626                /* Error red */
--yugo-warning: #D97706              /* Warning amber */
--yugo-info: #0EA5E9                 /* Info cyan */
```

### Typography
- **Font Family**: Inter (system-ui fallback) + JetBrains Mono for code
- **Scale**: Display (28px), Heading (20px), Subhead (16px), Body (14px), Caption (12px)

## Development

### Prerequisites
- Node.js 22+
- npm 10+
- Angular CLI 20+

### Installation
```bash
npm install
```

### Start Development Server
```bash
npm start
```

Server runs at `http://localhost:4200/`

### Build for Production
```bash
npm run build
```

Output in `dist/`

## Authentication

### Demo Credentials
- **Email**: `admin@yugo.online`
- **Password**: `demo123`

The app uses mock authentication during development. In production, it expects a backend API at `/api/auth/login` that returns a JWT token.

## Data Models

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'SUPER_ADMIN' | 'OPERATOR' | 'PASSENGER' | 'CONDUCTOR';
  userType: 'REGULAR' | 'STUDENT' | 'ELDERLY';
  walletBalance: number;
}
```

### Route
```typescript
interface Route {
  id: number;
  routeNumber: string;
  name: string;
  originStop: string;
  destinationStop: string;
  farePerKm: number;
  operatorId: string;
  status: 'ACTIVE' | 'INACTIVE';
}
```

### Trip
```typescript
interface Trip {
  id: string;
  userId: string;
  conductorId: string;
  routeId: number;
  boardStopId: number;
  alightStopId: number;
  fare: number;
  boardedAt: string;
  alightedAt: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}
```

## Role-Based Features

### Super Admin Can Access
- All dashboard features
- User management
- Operator management
- Evaluation metrics
- Platform settings

### Operator Can Access
- Dashboard (scoped to their org)
- Their routes and stops
- Their fleet and conductors
- Their transactions
- Their settings

## Routing

All routes are lazy-loaded for optimal performance:

- `/auth/login` — Public login page
- `/dashboard` — Main dashboard (protected)
- `/users` — User management (Admin only)
- `/operators` — Operator management (Admin only)
- `/routes` — Routes and stops management
- `/fares` — Fare configuration
- `/transactions` — Transaction history
- `/fleet` — Real-time fleet tracking
- `/conductors` — Conductor management
- `/evaluation` — Performance evaluation (Admin only)
- `/audit` — Audit logs
- `/settings` — User and system settings

## Responsive Design

The application is fully responsive:
- **Desktop (≥1280px)**: Full sidebar (260px) + content
- **Tablet (960-1279px)**: Collapsed sidebar (64px icons)
- **Mobile (<960px)**: Hidden sidebar with hamburger menu

## Next Steps

1. **Backend Integration**: Connect to real API endpoints
2. **Additional Modules**: Implement Users, Operators, Routes, Fleet, Evaluation, etc.
3. **Charts & Visualization**: Add Chart.js for advanced analytics
4. **Map Integration**: Implement MapLibre GL JS for fleet tracking
5. **Real-time Updates**: Set up WebSocket for live GPS data
6. **Testing**: Add unit and E2E tests with Karma and Cypress
7. **Deployment**: Deploy to `dashboard.yugo.online`

## Contributing

This is a production-ready template. Follow Angular best practices:
- Use standalone components
- Leverage Signals for state management
- Keep components focused and reusable
- Use lazy-loaded routes
- Maintain strict TypeScript typing

## License

© 2024 Yugo Platform. All rights reserved.
