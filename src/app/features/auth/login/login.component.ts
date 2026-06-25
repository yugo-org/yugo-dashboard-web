import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import lottie, { AnimationItem } from 'lottie-web';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-screen min-h-screen overflow-x-hidden bg-[#eef3fb] text-yugo-ink">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(14,165,233,0.16),transparent_28%),radial-gradient(circle_at_74%_20%,rgba(245,197,24,0.14),transparent_26%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_46%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex min-h-screen w-full max-w-[1540px] flex-col px-4 py-4 sm:px-6 lg:px-8 xl:px-10">
        <header class="flex h-14 items-center justify-between">
          <a class="flex items-center" aria-label="Yugo Dashboard">
            <img src="/logo-full.svg" alt="Yugo" class="h-9 w-auto" />
          </a>

          <nav class="login-display hidden items-center gap-8 text-sm font-semibold text-yugo-ink-secondary md:flex">
            <a href="#overview" class="text-yugo-primary">Overview</a>
            <a href="#support" class="transition-colors hover:text-yugo-primary">Support</a>
          </nav>

          <div class="flex items-center gap-3">
            <span class="login-display hidden text-sm font-semibold text-yugo-primary sm:inline-flex">Sign in</span>
            <span class="login-display rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-ink shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
              Register
            </span>
          </div>
        </header>

        <main id="overview" class="grid flex-1 items-center gap-7 py-4 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 lg:py-3 xl:grid-cols-[minmax(0,1fr)_430px]">
          <section class="order-2 flex flex-col justify-center lg:order-1 lg:pr-4">
            <div class="max-w-2xl">
              <p class="login-display mb-4 inline-flex rounded-full border border-white/70 bg-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-yugo-primary shadow-sm">
                Kathmandu smart transit
              </p>
              <h1 class="login-display max-w-xl text-[clamp(2.15rem,4.1vw,3.8rem)] font-semibold leading-[1.04] tracking-normal text-[#4969df]">
                Welcome to Yugo Dashboard
              </h1>
              <p class="mt-4 max-w-xl text-[15px] leading-7 text-yugo-ink-secondary">
                Manage routes, operators, fleet movement, wallet activity, and trip audits for Nepal's public transport network from one operational control room.
              </p>
            </div>

            <div class="relative mx-auto my-2 flex w-full max-w-[360px] items-center justify-center sm:max-w-[400px] lg:mx-0 lg:my-1 xl:max-w-[430px]">
              <div class="absolute inset-x-10 bottom-4 h-20 rounded-[50%] bg-[#a9b9dc]/25 blur-2xl"></div>
              <div
                #animationHost
                class="relative z-10 aspect-square w-full max-w-[330px] drop-shadow-[0_24px_30px_rgba(73,105,223,0.14)] sm:max-w-[360px] xl:max-w-[390px]"
                aria-label="Animated Yugo login illustration"
              ></div>
            </div>

            <div class="grid max-w-2xl grid-cols-1 gap-3 text-sm text-yugo-ink-secondary sm:grid-cols-3 lg:mt-1">
              <div class="rounded-lg border border-white/70 bg-white/50 px-4 py-3 shadow-sm">
                <strong class="block text-yugo-ink">Role access</strong>
                Super Admin and Operator views
              </div>
              <div class="rounded-lg border border-white/70 bg-white/50 px-4 py-3 shadow-sm">
                <strong class="block text-yugo-ink">Live operations</strong>
                Fleet, routes, trips, and audits
              </div>
              <div class="rounded-lg border border-white/70 bg-white/50 px-4 py-3 shadow-sm">
                <strong class="block text-yugo-ink">Wallet control</strong>
                Transactions and fare activity
              </div>
            </div>
          </section>

          <section class="order-1 flex items-center lg:order-2">
            <form
              [formGroup]="loginForm"
              (ngSubmit)="onSubmit()"
              class="mx-auto w-full max-w-[400px] space-y-4 rounded-xl border border-white/70 bg-white/50 p-5 shadow-[0_22px_64px_rgba(73,105,223,0.14)] backdrop-blur-xl sm:p-6 lg:bg-white/36 lg:shadow-[0_24px_72px_rgba(73,105,223,0.12)] xl:max-w-[420px]"
            >
              <div class="lg:hidden">
                <img src="/logo-full.svg" alt="Yugo Dashboard" class="mb-4 h-10 w-auto" />
                <h2 class="login-display text-heading font-semibold text-[#4969df]">Sign in to Yugo</h2>
                <p class="mt-2 text-sm text-yugo-ink-secondary">Smart public transit operations for Kathmandu.</p>
              </div>

              <div class="hidden lg:block">
                <h2 class="login-display text-heading font-semibold text-yugo-ink">Sign in</h2>
                <p class="mt-1 text-sm text-yugo-ink-secondary">Continue to the Yugo operations dashboard.</p>
              </div>

              <div class="space-y-3">
                <div>
                  <label for="email" class="sr-only">Email address</label>
                  <div class="relative">
                    <input
                      id="email"
                      type="email"
                      formControlName="email"
                      autocomplete="email"
                      placeholder="Enter your email address"
                      class="h-[52px] w-full rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none shadow-[0_10px_20px_rgba(73,105,223,0.07)] transition focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10"
                      [class.border-yugo-error]="emailError"
                    />
                  </div>
                  @if (emailError) {
                    <p class="mt-2 text-sm text-yugo-error">{{ emailError }}</p>
                  }
                </div>

                <div>
                  <label for="password" class="sr-only">Password</label>
                  <div class="relative">
                    <input
                      id="password"
                      [type]="showPassword() ? 'text' : 'password'"
                      formControlName="password"
                      autocomplete="current-password"
                      placeholder="Password"
                      class="h-[52px] w-full rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 pr-12 text-sm text-yugo-ink outline-none shadow-[0_10px_20px_rgba(73,105,223,0.07)] transition focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10"
                      [class.border-yugo-error]="passwordError"
                    />
                    <button
                      type="button"
                      class="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-yugo-ink-muted transition hover:bg-white hover:text-yugo-primary"
                      (click)="togglePasswordVisibility()"
                      [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                    >
                      @if (showPassword()) {
                        <svg viewBox="0 0 24 24" aria-hidden="true" class="h-5 w-5">
                          <path fill="currentColor" d="M12 6.5c4.26 0 7.34 3.06 8.74 5.5A11.8 11.8 0 0 1 18 15.1l-1.43-1.43A4.71 4.71 0 0 0 16.75 12 4.75 4.75 0 0 0 12 7.25c-.58 0-1.14.1-1.65.3L9.2 6.4c.88-.04 1.8.1 2.8.1Zm0 11c-4.26 0-7.34-3.06-8.74-5.5a11.67 11.67 0 0 1 4.1-4.23L5.64 6.05 6.7 5 19 17.3l-1.06 1.05-2.03-2.03A8.6 8.6 0 0 1 12 17.5Zm-3.3-8.3A4.74 4.74 0 0 0 12 16.75c.86 0 1.67-.23 2.36-.63l-1.72-1.72a2.5 2.5 0 0 1-3.04-3.04L8.7 9.2Z"/>
                        </svg>
                      } @else {
                        <svg viewBox="0 0 24 24" aria-hidden="true" class="h-5 w-5">
                          <path fill="currentColor" d="M12 5.75c4.95 0 8.37 3.78 9.75 6.25-1.38 2.47-4.8 6.25-9.75 6.25S3.63 14.47 2.25 12C3.63 9.53 7.05 5.75 12 5.75Zm0 10.5A4.25 4.25 0 1 0 12 7.75a4.25 4.25 0 0 0 0 8.5Zm0-1.75A2.5 2.5 0 1 1 12 9.5a2.5 2.5 0 0 1 0 5Z"/>
                        </svg>
                      }
                    </button>
                  </div>
                  @if (passwordError) {
                    <p class="mt-2 text-sm text-yugo-error">{{ passwordError }}</p>
                  }
                </div>
              </div>

              <div class="flex flex-col gap-3 text-sm text-yugo-ink-secondary sm:flex-row sm:items-center sm:justify-between">
                <label class="inline-flex items-center gap-3">
                  <input type="checkbox" checked class="h-4 w-4 rounded border-yugo-border text-yugo-primary focus:ring-yugo-primary" />
                  Keep me signed in
                </label>
                <span class="font-medium text-yugo-primary">Protected admin access</span>
              </div>

              @if (error()) {
                <div class="rounded-2xl border border-yugo-error/30 bg-yugo-error-bg px-4 py-3">
                  <p class="text-sm text-yugo-error">{{ error() }}</p>
                </div>
              }

              <button
                type="submit"
                [disabled]="isLoading()"
                class="login-display h-[52px] w-full rounded-lg bg-[#4164ea] px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_14px_26px_rgba(65,100,234,0.22)] transition hover:-translate-y-0.5 hover:bg-yugo-primary disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                @if (isLoading()) {
                  Signing in...
                } @else {
                  Sign in
                }
              </button>

              <div class="flex items-center gap-4 text-sm text-yugo-ink-muted">
                <span class="h-px flex-1 bg-yugo-border"></span>
                Demo access
                <span class="h-px flex-1 bg-yugo-border"></span>
              </div>

              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  class="rounded-lg bg-[#e9eefb]/80 px-4 py-3 text-left text-sm text-yugo-ink-secondary shadow-sm transition hover:bg-white"
                  (click)="fillDemoCredentials()"
                >
                  <span class="block font-semibold text-yugo-ink">Super Admin</span>
                  admin&#64;yugo.online
                </button>
                <div class="rounded-lg bg-[#e9eefb]/80 px-4 py-3 text-sm text-yugo-ink-secondary shadow-sm">
                  <span class="block font-semibold text-yugo-ink">Password</span>
                  demo123
                </div>
              </div>
            </form>
          </section>
        </main>

        <footer id="support" class="relative flex flex-col gap-2 pb-2 text-xs text-yugo-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2024 Yugo Dashboard. All rights reserved.</span>
          <span id="platform">QR/NFC fares · Wallets · Fleet intelligence · Audit logs</span>
          <span id="wallet" class="sr-only">Wallet and fare management access</span>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .login-screen {
      font-family: 'DM Sans', sans-serif;
    }

    .login-display {
      font-family: 'Syne', sans-serif;
    }
  `]
})
export class LoginComponent implements AfterViewInit, OnDestroy {
  @ViewChild('animationHost') private animationHost?: ElementRef<HTMLElement>;

  loginForm!: ReturnType<FormBuilder['group']>;
  private animation?: AnimationItem;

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
  submitted = signal(false);
  showPassword = signal(false);

  ngAfterViewInit(): void {
    if (!this.animationHost) {
      return;
    }

    this.animation = lottie.loadAnimation({
      container: this.animationHost.nativeElement,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: '/animations/login-character.json'
    });
  }

  ngOnDestroy(): void {
    this.animation?.destroy();
  }

  get emailError(): string | null {
    const control = this.loginForm.get('email');
    if (!control || (!this.submitted() && !control.touched && !control.dirty)) {
      return null;
    }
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
    if (!control || (!this.submitted() && !control.touched && !control.dirty)) {
      return null;
    }
    if (control?.hasError('required')) {
      return 'Password is required';
    }
    if (control?.hasError('minlength')) {
      return 'Password must be at least 6 characters';
    }
    return null;
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  fillDemoCredentials(): void {
    this.loginForm.patchValue({
      email: 'admin@yugo.online',
      password: 'demo123'
    });
    this.loginForm.markAsDirty();
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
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
