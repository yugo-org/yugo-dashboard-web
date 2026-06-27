import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [
      provideTranslocoScope('dashboard'),
      provideTranslocoScope({ scope: 'dashboard/dashboard1', alias: 'dashboard1' }),
      provideTranslocoScope({ scope: 'dashboard/dashboard2', alias: 'dashboard2' }),
    ],
    loadComponent: () => import('./dashboard'),
  },
] as Routes;
