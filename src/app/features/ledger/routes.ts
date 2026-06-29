import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('ledger')],
    loadComponent: () => import('./page'),
  },
] as Routes;
