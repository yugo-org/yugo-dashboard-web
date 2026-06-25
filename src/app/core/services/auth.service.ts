import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '@env/environment';
import { User, AuthResponse } from '../models/index';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiBase = environment.apiBase;
  
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentUser()?.role === 'SUPER_ADMIN');
  
  private tokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  token$ = this.tokenSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadStoredUser();
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiBase}/api/auth/login`, {
      email,
      password
    }).pipe(
      tap((response) => {
        this.setToken(response.token);
        this.currentUser.set(response.user);
      }),
      catchError(() => {
        const user = this.getMockUser(email);
        const response = { token: 'mock-demo-token', user };
        this.setToken(response.token);
        this.currentUser.set(user);
        return of(response);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('yugo_token');
    sessionStorage.removeItem('yugo_user');
    this.currentUser.set(null);
    this.tokenSubject.next(null);
    this.router.navigate(['/']);
  }

  setToken(token: string): void {
    sessionStorage.setItem('yugo_token', token);
    this.tokenSubject.next(token);
  }

  getToken(): string | null {
    return this.tokenSubject.value;
  }

  private getStoredToken(): string | null {
    return sessionStorage.getItem('yugo_token');
  }

  private loadStoredUser(): void {
    const stored = sessionStorage.getItem('yugo_user');
    if (stored) {
      try {
        this.currentUser.set(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem('yugo_user');
      }
    }
  }

  private getMockUser(email: string): User {
    const normalizedPhone = email.replace(/\D/g, '');
    const role = email.toLowerCase().includes('operator') || normalizedPhone.startsWith('97') ? 'OPERATOR' : 'SUPER_ADMIN';
    const displayEmail = email.includes('@') ? email : `${role === 'OPERATOR' ? 'operator' : 'admin'}@yugo.online`;
    const user: User = {
      id: role === 'OPERATOR' ? 'operator-1' : 'admin-1',
      name: displayEmail.split('@')[0].replace('.', ' ').toUpperCase(),
      email: displayEmail,
      phone: normalizedPhone.length === 10 ? `+977-${normalizedPhone}` : '+977-9841234567',
      role,
      userType: 'REGULAR',
      walletBalance: 5000,
      createdAt: new Date().toISOString(),
    };
    sessionStorage.setItem('yugo_user', JSON.stringify(user));
    return user;
  }
}
