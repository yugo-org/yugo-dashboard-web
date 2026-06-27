import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';

export const noAuthGuard: CanActivateFn = async (_route, _state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.currentUser()) {
    try {
      await authService.refreshAccessToken();
    } catch {
      // No valid session — show login page
    }
  }

  if (authService.currentUser()) {
    return router.parseUrl(authService.landingRoute());
  }

  return true;
};
