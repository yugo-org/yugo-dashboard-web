import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthLoginRequest,
  AuthLoginResponse,
  AuthOtpRequest,
  AuthOtpResponse,
  AuthOtpVerifyRequest,
  AuthPasswordResetConfirmRequest,
  AuthPasswordResetResponse,
  AuthRefreshResponse,
  AuthRegisterRequest,
  AuthUser,
} from './auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _http = inject(HttpClient);
  private readonly _router = inject(Router);

  private readonly _accessToken = signal<string | null>(null);
  private readonly _currentUser = signal<AuthUser | null>(null);
  private refreshPromise: Promise<AuthRefreshResponse> | null = null;
  private sessionGeneration = 0;

  public readonly currentUser = this._currentUser.asReadonly();
  public readonly accessToken = this._accessToken.asReadonly();
  public readonly isAuthenticated = computed(() => !!this._accessToken() && !!this._currentUser());
  public readonly isAdmin = computed(() => this._currentUser()?.role === 'ADMIN');
  public readonly isSuperAdmin = this.isAdmin;
  public readonly isOperator = computed(() => {
    const role = this._currentUser()?.role;
    return role === 'OPERATOR' || role === 'ORG_OWNER' || role === 'ORG_MANAGER' || role === 'CONDUCTOR' || role === 'DRIVER';
  });
  public readonly isPassenger = computed(() => this._currentUser()?.role === 'PASSENGER');

  setUser(user: AuthUser): void {
    this._currentUser.set(user);
  }

  setAccessToken(token: string | null): void {
    this._accessToken.set(token);
  }

  clearSession(): void {
    this.sessionGeneration++;
    this._accessToken.set(null);
    this._currentUser.set(null);
  }

  async initializeSession(): Promise<void> {
    if (this._accessToken() && this._currentUser()) {
      return;
    }

    if (this.isPublicAuthPath()) {
      return;
    }

    try {
      await this.refreshAccessToken();
    } catch {
      // Missing/expired refresh cookie is normal for logged-out users.
    }
  }

  login(payload: AuthLoginRequest) {
    return this._http.post<AuthLoginResponse>(this.authUrl('/login'), payload, { withCredentials: true });
  }

  register(payload: AuthRegisterRequest) {
    return this._http.post<AuthUser>(this.authUrl('/register'), payload, { withCredentials: true });
  }

  sendOtp(payload: AuthOtpRequest) {
    return this._http.post<AuthOtpResponse>(this.authUrl('/otp/send'), payload, { withCredentials: true });
  }

  verifyOtp(payload: AuthOtpVerifyRequest) {
    return this._http.post<AuthOtpResponse>(this.authUrl('/otp/verify'), payload, { withCredentials: true });
  }

  resendOtp(payload: AuthOtpRequest) {
    return this._http.post<AuthOtpResponse>(this.authUrl('/otp/resend'), payload, { withCredentials: true });
  }

  requestPasswordReset(phone: string) {
    return this._http.post<AuthPasswordResetResponse>(this.authUrl('/password/reset-request'), null, {
      params: { phone },
      withCredentials: true,
    });
  }

  resetPassword(payload: AuthPasswordResetConfirmRequest) {
    return this._http.post<AuthPasswordResetResponse>(this.authUrl('/password/reset'), null, {
      params: {
        phone: payload.phone,
        otp: payload.otp,
        newPassword: payload.newPassword,
      },
      withCredentials: true,
    });
  }

  refreshSession() {
    return this._http.post<AuthRefreshResponse>(this.authUrl('/refresh'), '', { withCredentials: true });
  }

  refreshAccessToken(): Promise<AuthRefreshResponse> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const generation = this.sessionGeneration;
    this.refreshPromise = firstValueFrom(this.refreshSession())
      .then((response) => {
        if (generation === this.sessionGeneration) {
          this.applyAuthResponse(response);
        }
        return response;
      })
      .catch((error) => {
        if (generation === this.sessionGeneration) {
          this.clearSession();
        }
        throw error;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
  }

  fetchCurrentUser() {
    return this._http.get<AuthUser>(this.authUrl('/me'));
  }

  async loginAndStartSession(payload: AuthLoginRequest): Promise<AuthUser> {
    this.sessionGeneration++;
    this.refreshPromise = null;
    const response = await firstValueFrom(this.login(payload));
    return this.applyAuthResponse(response) ?? this.normalizeUser(response.user);
  }

  async logout(): Promise<boolean> {
    try {
      await firstValueFrom(this._http.post<void>(this.authUrl('/logout'), null, { withCredentials: true }));
    } catch {
      // If the server session is already gone, still clear the frontend state.
    } finally {
      this.clearSession();
    }

    const navigated = await this._router.navigate(['/login']);
    toast.success('Logged out successfully');
    return navigated;
  }

  handleAuthResponse(user: AuthUser, accessToken?: string | null): void {
    this._currentUser.set(this.normalizeUser(user));
    if (accessToken !== undefined) {
      this._accessToken.set(accessToken);
    }
  }

  landingRoute(): string {
    const role = this._currentUser()?.role;
    if (role === 'PASSENGER') {
      return '/passenger-notice';
    }
    return '/dashboard';
  }

  isPassengerUser(): boolean {
    return this.isPassenger();
  }

  private authUrl(path: string): string {
    return `${environment.apiBase.replace(/\/$/, '')}/api/v1/auth${path}`;
  }

  private applyAuthResponse(response: AuthLoginResponse | AuthRefreshResponse): AuthUser | null {
    this._accessToken.set(response.accessToken);

    if (!response.user) {
      return this._currentUser();
    }

    const user = this.normalizeUser(response.user);
    this._currentUser.set(user);
    return user;
  }

  private isPublicAuthPath(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    const path = window.location.pathname.replace(/\/$/, '') || '/';
    return path === '/' || path === '/login' || path === '/signup' || path === '/reset-password' || path === '/passenger-notice';
  }

  private normalizeUser(user: AuthUser): AuthUser {
    return {
      ...user,
      isActive: user.isActive ?? user.active ?? true,
    };
  }
}
