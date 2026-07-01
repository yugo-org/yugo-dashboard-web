import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { AuthRole } from '@core/auth/auth.models';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as AuthRole[] | undefined;
  const role = authService.currentUser()?.role;

  if (!allowedRoles?.length || (role && allowedRoles.includes(role))) {
    return true;
  }

  return router.parseUrl('/dashboard');
};
