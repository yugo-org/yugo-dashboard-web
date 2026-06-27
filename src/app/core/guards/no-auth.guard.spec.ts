import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../auth/auth-service';
import { noAuthGuard } from './no-auth.guard';

@Component({ template: '<h1>Home Page</h1>' })
class Home {}

@Component({ template: '<h1>Login Page</h1>' })
class Login {}

describe('noAuthGuard', () => {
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
          { path: '', component: Home },
          { path: 'login', component: Login, canActivate: [noAuthGuard] },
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

  it('redirects away from login when user is authenticated', async () => {
    await setup(true);
    await harness.navigateByUrl('/login', Home);
    expect(harness.routeNativeElement?.textContent).toContain('Home Page');
    expect(router.url).toBe('/');
  });

  it('allows navigation to login when user is not authenticated', async () => {
    await setup(false);
    await harness.navigateByUrl('/login', Login);
    expect(harness.routeNativeElement?.textContent).toContain('Login Page');
    expect(router.url).toBe('/login');
  });
});
