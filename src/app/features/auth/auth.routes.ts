import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SupportComponent } from './support/support.component';

export default [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'support',
    component: SupportComponent
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
] as Routes;
