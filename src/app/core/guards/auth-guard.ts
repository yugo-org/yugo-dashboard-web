import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';

export const authGuard: CanActivateFn = async (_route, _state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.currentUser()) {
    try {
      await authService.refreshAccessToken();
    } catch {
      return router.parseUrl('/login');
    }
  }

  if (authService.currentUser()) {
    if (authService.isPassenger()) {
      return router.parseUrl('/passenger-notice');
    }

    return true;
  }

  return router.parseUrl('/login');
};
