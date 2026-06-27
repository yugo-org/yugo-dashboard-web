import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth-service';

describe('AuthService', () => {
  let service: AuthService;
  let router: Router;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });

    service = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('starts with an empty session', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.accessToken()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('setUser updates currentUser', () => {
    service.setUser({
      id: '1',
      phone: '9800000001',
      fullName: 'John Doe',
      role: 'ADMIN',
      userType: 'REGULAR',
      isActive: true,
    });

    expect(service.currentUser()?.fullName).toBe('John Doe');
    expect(service.isSuperAdmin()).toBe(true);
  });

  it('logout clears session and navigates to login', async () => {
    service.setAccessToken('token');
    service.setUser({
      id: '1',
      phone: '9800000001',
      fullName: 'John Doe',
      role: 'ADMIN',
      userType: 'REGULAR',
      isActive: true,
    });

    const logoutPromise = service.logout();
    const request = httpMock.expectOne('https://api.yugoo.online/api/v1/auth/logout');
    expect(request.request.method).toBe('POST');
    request.flush({});

    await logoutPromise;

    expect(service.currentUser()).toBeNull();
    expect(service.accessToken()).toBeNull();
    expect(router.url).toBe('/login');
  });
});
