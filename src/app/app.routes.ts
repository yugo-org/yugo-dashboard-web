import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/shell/app-shell.component';
import { authGuard } from './core/guards/auth.guard';
import { superAdminGuard } from './core/guards/super-admin.guard';
import { ContactComponent } from './features/auth/contact/contact.component';
import { LoginComponent } from './features/auth/login/login.component';
import { SupportComponent } from './features/auth/support/support.component';

export const routes: Routes = [
  { path: '', component: LoginComponent, pathMatch: 'full' },
  { path: 'support', component: SupportComponent },
  { path: 'contact', component: ContactComponent },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes'),
        data: { title: 'Dashboard' }
      },
      {
        path: 'users',
        loadChildren: () => import('./features/users/users.routes'),
        data: { title: 'Users' },
        canActivate: [superAdminGuard]
      },
      {
        path: 'operators',
        loadChildren: () => import('./features/operators/operators.routes'),
        data: { title: 'Operators' },
        canActivate: [superAdminGuard]
      },
      {
        path: 'routes',
        loadChildren: () => import('./features/routes/routes.routes'),
        data: { title: 'Routes & Stops' }
      },
      {
        path: 'fares',
        loadChildren: () => import('./features/fares/fares.routes'),
        data: { title: 'Fare Management' }
      },
      {
        path: 'transactions',
        loadChildren: () => import('./features/transactions/transactions.routes'),
        data: { title: 'Transactions' }
      },
      {
        path: 'fleet',
        loadChildren: () => import('./features/fleet/fleet.routes'),
        data: { title: 'Fleet Monitoring' }
      },
      {
        path: 'conductors',
        loadChildren: () => import('./features/conductors/conductors.routes'),
        data: { title: 'Conductors' }
      },
      {
        path: 'evaluation',
        loadChildren: () => import('./features/evaluation/evaluation.routes'),
        data: { title: 'Evaluation' },
        canActivate: [superAdminGuard]
      },
      {
        path: 'audit',
        loadChildren: () => import('./features/audit/audit.routes'),
        data: { title: 'Audit Logs' }
      },
      {
        path: 'settings',
        loadChildren: () => import('./features/settings/settings.routes'),
        data: { title: 'Settings' }
      },
    ]
  },
  { path: '**', redirectTo: '' }
];
