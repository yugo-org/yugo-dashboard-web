import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('transactions')],
    loadComponent: () => import('./page'),
    
  },
  { path: ':transactionId', loadComponent: () => import('./detail/page') },
] as Routes;
