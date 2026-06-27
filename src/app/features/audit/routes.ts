import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('audit')],
    loadComponent: () => import('./page'),
  },
] as Routes;
