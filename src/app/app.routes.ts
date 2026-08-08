import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayout } from './layout/app/layout';
import { EmptyLayout } from './layout/empty/empty';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '',
    component: EmptyLayout,
    data: { preload: true },
    loadChildren: () => import('./features/auth/routes'),
  },

  // Public Khalti top-up return page (no auth guard — session may be lost during redirect)
  {
    path: 'wallet/topup/result',
    title: 'topupResult',
    providers: [provideTranslocoScope('wallet')],
    loadComponent: () => import('./features/wallet/topup-result/page'),
  },

  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'dashboard',
        data: { breadcrumb: 'navigation.dashboard' },
        loadChildren: () => import('./features/dashboard/routes'),
      },
      {
        path: 'users',
        title: 'users',
        data: { breadcrumb: 'navigation.users', preload: true, roles: ['ADMIN'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/users/routes'),
      },
      {
        path: 'operators',
        title: 'operators',
        data: { breadcrumb: 'navigation.operators', roles: ['ADMIN'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/operators/routes'),
      },
      {
        path: 'routes',
        title: 'routes',
        data: { breadcrumb: 'navigation.routesStops' },
        loadChildren: () => import('./features/routes-stops/routes'),
      },
      {
        path: 'journey-planner',
        title: 'journeyPlanner',
        data: { breadcrumb: 'navigation.journeyPlanner' },
        loadChildren: () => import('./features/journey-planner/routes'),
      },
      {
        path: 'fares',
        title: 'fares',
        data: {
          breadcrumb: 'navigation.fares',
          roles: ['ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/fares/routes'),
      },
      {
        path: 'transactions',
        title: 'transactions',
        data: { breadcrumb: 'navigation.transactions', roles: ['ADMIN', 'PASSENGER'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/transactions/routes'),
      },
      {
        path: 'wallets',
        title: 'wallets',
        data: { breadcrumb: 'navigation.wallets', roles: ['ADMIN', 'PASSENGER'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/wallet/routes'),
      },
      {
        path: 'ledger',
        title: 'ledger',
        data: { breadcrumb: 'navigation.ledger', roles: ['ADMIN', 'OPERATOR', 'ORG_OWNER'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/ledger/routes'),
      },
      {
        path: 'trips',
        title: 'trips',
        data: {
          breadcrumb: 'navigation.trips',
          roles: ['ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER', 'PASSENGER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/trips/routes'),
      },
      {
        path: 'fleet',
        title: 'fleet',
        data: {
          breadcrumb: 'navigation.fleet',
          roles: ['ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/fleet/routes'),
      },
      {
        path: 'tickets',
        title: 'tickets',
        data: {
          breadcrumb: 'navigation.tickets',
          roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/tickets/routes'),
      },
      {
        path: 'devices',
        title: 'devices',
        data: {
          breadcrumb: 'navigation.devices',
          roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/devices/routes'),
      },
      {
        path: 'tracking',
        title: 'tracking',
        data: {
          breadcrumb: 'navigation.tracking',
          roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER', 'PASSENGER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/tracking/routes'),
      },
      {
        path: 'operator-assignments',
        title: 'operatorAssignments',
        data: {
          breadcrumb: 'navigation.operatorAssignments',
          roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/operator-assignments/routes'),
      },
      {
        path: 'conductors',
        title: 'conductors',
        data: {
          breadcrumb: 'navigation.conductors',
          roles: ['ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'],
        },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/conductors/routes'),
      },
      {
        path: 'evaluation',
        title: 'evaluation',
        data: { breadcrumb: 'navigation.evaluation', roles: ['ADMIN'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/evaluation/routes'),
      },
      {
        path: 'audit',
        title: 'audit',
        data: { breadcrumb: 'navigation.audit', roles: ['ADMIN'] },
        canActivate: [roleGuard],
        loadChildren: () => import('./features/audit/routes'),
      },

      {
        path: 'profile',
        title: 'profile',
        data: { breadcrumb: 'navigation.profile' },
        loadChildren: () => import('./features/profile/routes'),
      },
      {
        path: 'settings',
        title: 'settings',
        data: { breadcrumb: 'navigation.settings', preload: true },
        loadChildren: () => import('./features/settings/routes'),
      },
    ],
  },

  {
    path: '',
    component: EmptyLayout,
    loadChildren: () => import('./features/errors/routes'),
  },

  { path: '**', redirectTo: '404-not-found' },
];
