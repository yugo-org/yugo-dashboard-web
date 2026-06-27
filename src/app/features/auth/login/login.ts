import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LOCAL_STORAGE } from '@core/config/tokens';
import { AuthService } from '@core/auth/auth-service';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header';
import { User } from '@shared/models/user';
import { toast } from '@spartan-ng/brain/sonner';

export const YUGO_PUBLIC_DEMO_USER = {
  id: 'yugo-admin-1',
  name: 'Yugo Admin',
  email: 'admin@yugo.online',
  avatar: 'https://i.pravatar.cc/120?u=yugo-admin',
  phoneNumber: '+9779841234567',
  role: 'super_admin' as const,
  status: 'active' as const,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  orgId: null,
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PublicHeaderComponent, PublicFooterComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export default class LoginComponent implements AfterViewInit, OnDestroy {
  @ViewChild('animationHost') private animationHost?: ElementRef<HTMLElement>;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly localStorage = inject(LOCAL_STORAGE);

  readonly loginForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly showPassword = signal(false);

  private animation?: { destroy(): void };
  private destroyed = false;

  ngAfterViewInit(): void {
    void this.loadAnimation();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.animation?.destroy();
  }

  get phoneError(): string | null {
    const control = this.loginForm.get('phone');
    if (!control || (!this.submitted() && !control.touched && !control.dirty)) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Phone number is required';
    }
    if (control.hasError('pattern')) {
      return 'Enter a 10 digit Nepal number starting with 97 or 98';
    }
    return null;
  }

  get passwordError(): string | null {
    const control = this.loginForm.get('password');
    if (!control || (!this.submitted() && !control.touched && !control.dirty)) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Password is required';
    }
    if (control.hasError('minlength')) {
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
      password: 'demo123',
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

    const phone = this.loginForm.getRawValue().phone || '';
    const password = this.loginForm.getRawValue().password || '';

    if (!this.isValidDemoLogin(phone, password)) {
      const message = 'Invalid phone or password.';
      this.error.set(message);
      this.isLoading.set(false);
      toast.error('Login failed', {
        description: message,
      });
      return;
    }

    const user: User = {
      ...YUGO_PUBLIC_DEMO_USER,
      id: phone.startsWith('974') ? 'yugo-operator-1' : 'yugo-admin-1',
      name: phone.startsWith('974') ? 'Yugo Operator' : 'Yugo Admin',
      email: phone.startsWith('974') ? 'operator@yugo.online' : 'admin@yugo.online',
      phoneNumber: `+977${phone}`,
      role: phone.startsWith('974') ? 'operator' : 'super_admin',
      orgId: phone.startsWith('974') ? '1' : null,
    };

    this.localStorage?.setItem('token', 'yugo-demo-token');
    this.authService.setUser(user);
    toast.success('Login successful', {
      description: `Welcome back, ${user.name}.`,
    });

    void this.router.navigate(['/dashboard']).finally(() => {
      this.isLoading.set(false);
    });
  }

  private isValidDemoLogin(phone: string, password: string): boolean {
    if (password !== 'demo123') {
      return false;
    }

    return phone === '9841234567' || phone === '9741234567';
  }

  private async loadAnimation(): Promise<void> {
    if (!this.animationHost) {
      return;
    }

    const { default: lottie } = await import('lottie-web');
    if (this.destroyed || !this.animationHost) {
      return;
    }

    this.animation = lottie.loadAnimation({
      container: this.animationHost.nativeElement,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: '/animations/login-character.json',
    });
  }
}
