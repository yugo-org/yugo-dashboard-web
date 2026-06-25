import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-yugo-primary-subtle via-yugo-bg-page to-yugo-bg-page flex items-center justify-center px-4">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <img src="/logo-full.svg" alt="Yugo Dashboard" class="mx-auto mb-4 h-14 w-auto" />
          <h1 class="text-3xl font-bold text-yugo-ink">Yugo Dashboard</h1>
          <p class="text-yugo-ink-secondary mt-2">Smart Public Transit Platform</p>
        </div>

        <!-- Login Card -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="yugo-card space-y-6">
          <div>
            <h2 class="text-heading font-semibold text-yugo-ink mb-1">Sign In</h2>
            <p class="text-body text-yugo-ink-secondary">Welcome back to Kathmandu's transit hub</p>
          </div>

          <!-- Email Field -->
          <div>
            <label for="email" class="block text-sm font-medium text-yugo-ink mb-2">Email Address</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="admin&#64;yugo.online"
              class="yugo-input"
              [class.border-yugo-error]="emailError"
            />
            @if (emailError) {
              <p class="text-caption text-yugo-error mt-1">{{ emailError }}</p>
            }
          </div>

          <!-- Password Field -->
          <div>
            <label for="password" class="block text-sm font-medium text-yugo-ink mb-2">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              class="yugo-input"
              [class.border-yugo-error]="passwordError"
            />
            @if (passwordError) {
              <p class="text-caption text-yugo-error mt-1">{{ passwordError }}</p>
            }
          </div>

          <!-- Sign In Button -->
          <button
            type="submit"
            [disabled]="isLoading() || loginForm.invalid"
            class="w-full yugo-btn yugo-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            @if (isLoading()) {
              <span>Signing in...</span>
            } @else {
              <span>Sign In</span>
            }
          </button>

          @if (error()) {
            <div class="p-3 bg-yugo-error-bg border border-yugo-error rounded-lg">
              <p class="text-sm text-yugo-error">{{ error() }}</p>
            </div>
          }

          <!-- Demo Credentials -->
          <div class="pt-4 border-t border-yugo-border-light">
            <p class="text-xs text-yugo-ink-muted mb-3">Demo Credentials (for testing):</p>
            <div class="space-y-2 text-xs font-mono text-yugo-ink-secondary">
              <p>Email: admin&#64;yugo.online</p>
              <p>Password: demo123</p>
            </div>
          </div>
        </form>

        <!-- Footer -->
        <p class="text-center text-caption text-yugo-ink-muted mt-6">
          © 2024 Yugo Dashboard. All rights reserved.
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm!: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  isLoading = signal(false);
  error = signal<string | null>(null);

  get emailError(): string | null {
    const control = this.loginForm.get('email');
    if (control?.hasError('required')) {
      return 'Email is required';
    }
    if (control?.hasError('email')) {
      return 'Please enter a valid email';
    }
    return null;
  }

  get passwordError(): string | null {
    const control = this.loginForm.get('password');
    if (control?.hasError('required')) {
      return 'Password is required';
    }
    if (control?.hasError('minlength')) {
      return 'Password must be at least 6 characters';
    }
    return null;
  }

  onSubmit(): void {
    if (!this.loginForm.valid) {
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    const { email, password } = this.loginForm.value;

    this.authService.login(email || '', password || '').subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error.set('Invalid email or password');
        this.isLoading.set(false);
      }
    });
  }
}
