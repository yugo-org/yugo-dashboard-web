import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { normalizeNepalPhoneNumber } from '@core/auth/phone.util';
import { toast } from '@spartan-ng/brain/sonner';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PublicHeaderComponent, PublicFooterComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export default class LoginComponent implements AfterViewInit, OnDestroy {
  @ViewChild('animationHost') private animationHost?: ElementRef<HTMLElement>;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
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
    const normalized = normalizeNepalPhoneNumber(input.value);
    input.value = normalized;
    this.loginForm.get('phone')?.setValue(normalized, { emitEvent: false });
  }

  async onSubmit(): Promise<void> {
    if (this.isLoading()) {
      return;
    }

    this.submitted.set(true);
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    const phone = normalizeNepalPhoneNumber(this.loginForm.getRawValue().phone || '');
    const password = this.loginForm.getRawValue().password || '';

    try {
      const user = await this.authService.loginAndStartSession({ phone, password });
      toast.success('Login successful', {
        description: `Welcome back, ${user.fullName}.`,
      });
      await this.router.navigateByUrl(this.authService.landingRoute());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in. Check your phone number and password.';
      this.error.set(message);
      toast.error('Login failed', {
        description: message,
      });
    } finally {
      this.isLoading.set(false);
    }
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
