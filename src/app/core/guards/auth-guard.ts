import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { LOCAL_STORAGE } from '@core/config/tokens';
import { User } from '../../shared/models/user';

export const authGuard: CanActivateFn = (_route, _state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const _localStorage = inject(LOCAL_STORAGE);

  if (authService.currentUser()) return true;

  const token = _localStorage?.getItem('token');
  if (token) {
    const user: User = {
      id: '1',
      name: 'Yugo Admin',
      email: 'admin@yugo.online',
      avatar: 'https://i.pravatar.cc/120?u=yugo-admin',
      phoneNumber: '+9779841234567',
      role: 'super_admin',
      status: 'active',
      createdAt: new Date('2023-01-01T00:00:00Z'),
      orgId: null,
    };
    authService.setUser(user);
    return true;
  }

  return router.parseUrl('/login');
};
