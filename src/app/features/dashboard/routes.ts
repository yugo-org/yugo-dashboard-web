import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('dashboard')],
    loadComponent: () => import('./dashboard'),
  },
] as Routes;
