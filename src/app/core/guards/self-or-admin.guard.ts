import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';

export const selfOrAdminGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const currentUser = authService.currentUser();
  const userId = route.paramMap.get('userId');

  if (currentUser?.role === 'ADMIN' || (currentUser?.id && currentUser.id === userId)) {
    return true;
  }

  return router.parseUrl('/dashboard');
};
