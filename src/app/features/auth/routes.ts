import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { noAuthGuard } from '@core/guards/no-auth.guard';

export default [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    title: 'login',
    canActivate: [noAuthGuard],
    data: { preload: true },
    loadComponent: () => import('./login/login'),
  },
  {
    path: 'support',
    title: 'support',
    data: { preload: true },
    loadComponent: () => import('./support/support'),
  },
  {
    path: 'contact',
    title: 'contact',
    data: { preload: true },
    loadComponent: () => import('./contact/contact'),
  },
  {
    path: 'signup',
    title: 'signup',
    canActivate: [noAuthGuard],
    providers: [provideTranslocoScope('auth')],
    loadComponent: () => import('./signup/signup'),
  },
  {
    path: 'reset-password',
    title: 'resetPassword',
    canActivate: [noAuthGuard],
    providers: [provideTranslocoScope('auth')],
    loadComponent: () => import('./reset-password/reset-password'),
  },
  {
    path: 'two-step-verification',
    title: 'twoStepVerification',
    providers: [provideTranslocoScope('auth')],
    loadComponent: () => import('./two-step-verification/two-step-verification'),
  },
  {
    path: 'passenger-notice',
    title: 'passengerNotice',
    loadComponent: () => import('./passenger-notice/passenger-notice'),
  },
] as Routes;
