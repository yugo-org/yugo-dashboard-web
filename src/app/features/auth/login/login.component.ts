import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import lottie, { AnimationItem } from 'lottie-web';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-screen h-dvh overflow-hidden bg-[#eef3fb] text-yugo-ink">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(14,165,233,0.16),transparent_28%),radial-gradient(circle_at_74%_20%,rgba(245,197,24,0.14),transparent_26%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_46%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex h-dvh w-full max-w-[1360px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex h-12 shrink-0 items-center justify-between">
          <a class="flex items-center" aria-label="Yugo Dashboard">
            <img src="/logo-full.svg" alt="Yugo" class="h-9 w-auto" />
          </a>

          <nav class="login-display hidden items-center gap-8 text-sm font-semibold text-yugo-ink-secondary md:flex">
            <a href="#overview" class="text-yugo-primary">Overview</a>
            <a routerLink="/support" class="transition-colors hover:text-yugo-primary">Support</a>
          </nav>

          <div class="flex items-center gap-3">
            <span class="login-display hidden text-sm font-semibold text-yugo-primary sm:inline-flex">Sign in</span>
            <span class="login-display rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-ink shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
              Register
            </span>
          </div>
        </header>

        <main id="overview" class="grid min-h-0 flex-1 items-center gap-6 py-3 lg:grid-cols-[minmax(0,620px)_400px] lg:gap-14 xl:grid-cols-[minmax(0,650px)_420px]">
          <section class="hidden min-h-0 flex-col justify-center lg:flex">
            <div class="max-w-2xl">
              <div class="mb-3 flex items-center gap-3">
                <span class="login-display text-xl font-semibold text-yugo-primary">Namaste</span>
                <img src="/icons/namaste-hands.svg" alt="" class="h-10 w-10" aria-hidden="true" />
              </div>
              <h1 class="login-display max-w-xl text-[clamp(2.15rem,4.1vw,3.8rem)] font-semibold leading-[1.04] tracking-normal text-yugo-primary">
                Welcome to Yugo
              </h1>
              <p class="mt-4 max-w-xl text-[15px] leading-7 text-yugo-ink-secondary">
                Manage Nepal's public transport operations from one smart control room. Track routes, operators, fleets, wallets, fares, and trip audits in real time.
              </p>
            </div>

            <div class="relative my-1 flex w-full max-w-[390px] items-center justify-center xl:max-w-[420px]">
              <div class="absolute inset-x-10 bottom-4 h-20 rounded-[50%] bg-[#a9b9dc]/25 blur-2xl"></div>
              <div
                #animationHost
                class="login-animation relative z-10 aspect-square w-full max-w-[330px] drop-shadow-[0_24px_30px_rgba(73,105,223,0.14)] xl:max-w-[370px]"
                aria-label="Animated Yugo login illustration"
              ></div>
            </div>
          </section>

          <section class="flex min-h-0 items-center justify-center lg:justify-start">
            <form
              [formGroup]="loginForm"
              (ngSubmit)="onSubmit()"
              class="mx-auto w-full max-w-[400px] space-y-4 rounded-xl border border-white/70 bg-white/50 p-5 shadow-[0_22px_64px_rgba(73,105,223,0.14)] backdrop-blur-xl sm:p-6 lg:bg-white/36 lg:shadow-[0_24px_72px_rgba(73,105,223,0.12)] xl:max-w-[420px]"
            >
              <div class="lg:hidden">
                <img src="/logo-full.svg" alt="Yugo Dashboard" class="mb-4 h-10 w-auto" />
                <h2 class="login-display text-heading font-semibold text-yugo-primary">Sign in to Yugo</h2>
                <p class="mt-2 text-sm text-yugo-ink-secondary">Smart public transit operations for Kathmandu.</p>
              </div>

              <div class="hidden lg:block">
                <h2 class="login-display text-heading font-semibold text-yugo-ink">Sign in</h2>
                <p class="mt-1 text-sm text-yugo-ink-secondary">Continue to the Yugo operations dashboard.</p>
              </div>

              <div class="space-y-3">
                <div>
                  <label for="phone" class="sr-only">Phone number</label>
                  <div
                    class="flex h-[52px] w-full items-center overflow-hidden rounded-lg border border-transparent bg-[#e9eefb]/90 text-sm text-yugo-ink shadow-[0_10px_20px_rgba(73,105,223,0.07)] transition focus-within:border-yugo-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-yugo-primary/10"
                    [class.border-yugo-error]="phoneError"
                  >
                    <span class="login-display flex h-full items-center border-r border-yugo-border/70 px-4 font-semibold text-yugo-primary">+977</span>
                    <input
                      id="phone"
                      type="tel"
                      inputmode="numeric"
                      maxlength="10"
                      formControlName="phone"
                      autocomplete="tel-national"
                      placeholder="98XXXXXXXX"
                      class="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-yugo-ink outline-none placeholder:text-yugo-ink-muted"
                      (input)="normalizePhoneInput($event)"
                    />
                  </div>
                  @if (phoneError) {
                    <p class="mt-2 text-sm text-yugo-error">{{ phoneError }}</p>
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
                  <input type="checkbox" checked class="h-4 w-4 rounded border-yugo-border accent-yugo-primary focus:ring-yugo-primary" />
                  Keep me signed in
                </label>
              </div>

              @if (error()) {
                <div class="rounded-2xl border border-yugo-error/30 bg-yugo-error-bg px-4 py-3">
                  <p class="text-sm text-yugo-error">{{ error() }}</p>
                </div>
              }

              <button
                type="submit"
                [disabled]="isLoading()"
                class="login-display h-[52px] w-full rounded-lg bg-yugo-primary px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_14px_26px_rgba(91,33,182,0.24)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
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
                  (click)="loginAsDemo('admin')"
                >
                  <span class="block font-semibold text-yugo-ink">Super Admin</span>
                  +977 9841234567
                </button>
                <button
                  type="button"
                  class="rounded-lg bg-[#e9eefb]/80 px-4 py-3 text-left text-sm text-yugo-ink-secondary shadow-sm transition hover:bg-white"
                  (click)="loginAsDemo('operator')"
                >
                  <span class="block font-semibold text-yugo-ink">Operator</span>
                  +977 9741234567
                </button>
              </div>
            </form>
          </section>
        </main>

        <footer class="relative hidden shrink-0 flex-col gap-2 pb-1 text-xs text-yugo-ink-muted sm:flex-row sm:items-center sm:justify-between lg:flex">
          <span>© 2025 Yugo. All rights reserved.</span>
          <a href="https://yugoo.online" class="hover:underline hover:text-primary transition-colors">
          yugoo.online
          </a>
          <span id="platform">QR/NFC fares · Wallets · Fleet intelligence · Audit logs</span>
          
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

    @media (max-height: 760px) and (min-width: 1024px) {
      .login-feature-grid {
        display: none;
      }

      .login-animation {
        max-width: 300px;
      }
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
      phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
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

  get phoneError(): string | null {
    const control = this.loginForm.get('phone');
    if (!control || (!this.submitted() && !control.touched && !control.dirty)) {
      return null;
    }
    if (control?.hasError('required')) {
      return 'Phone number is required';
    }
    if (control?.hasError('pattern')) {
      return 'Enter a 10 digit Nepal number starting with 97 or 98';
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

  normalizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = input.value.replace(/\D/g, '').slice(0, 10);
    input.value = normalized;
    this.loginForm.get('phone')?.setValue(normalized, { emitEvent: false });
  }

  fillDemoCredentials(phone = '9841234567'): void {
    this.loginForm.patchValue({
      phone,
      password: 'demo123'
    });
    this.loginForm.markAsDirty();
  }

  loginAsDemo(role: 'admin' | 'operator'): void {
    this.fillDemoCredentials(role === 'admin' ? '9841234567' : '9741234567');
    this.onSubmit();
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    const { phone, password } = this.loginForm.value;

    this.authService.login(phone || '', password || '').subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error.set('Invalid phone number or password');
        this.isLoading.set(false);
      }
    });
  }
}
