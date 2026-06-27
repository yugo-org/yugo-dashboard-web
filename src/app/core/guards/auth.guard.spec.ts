import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../auth/auth-service';
import { authGuard } from './auth-guard';

@Component({ template: '<h1>Protected Page</h1>' })
class Protected {}

@Component({ template: '<h1>Login Page</h1>' })
class Login {}

describe('authGuard', () => {
  let authService: AuthService;
  let router: Router;
  let harness: RouterTestingHarness;

  async function setup(isAuthenticated: boolean) {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'protected', component: Protected, canActivate: [authGuard] },
          { path: 'login', component: Login },
        ]),
      ],
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);

    if (isAuthenticated) {
      authService.setAccessToken('token');
      authService.setUser({
        id: '1',
        phone: '9800000001',
        fullName: 'John Doe',
        role: 'ADMIN',
        userType: 'REGULAR',
        isActive: true,
      });
    }

    harness = await RouterTestingHarness.create();
  }

  it('allows navigation when user is authenticated', async () => {
    await setup(true);
    await harness.navigateByUrl('/protected', Protected);
    expect(harness.routeNativeElement?.textContent).toContain('Protected Page');
    expect(router.url).toBe('/protected');
  });

  it('redirects to login when user is not authenticated', async () => {
    await setup(false);
    await harness.navigateByUrl('/protected', Login);
    expect(harness.routeNativeElement?.textContent).toContain('Login Page');
    expect(router.url).toBe('/login');
  });
});
