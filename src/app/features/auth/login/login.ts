import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import type { AnimationItem } from 'lottie-web';
import { AuthService } from '@core/services/auth.service';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PublicHeaderComponent, PublicFooterComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent implements AfterViewInit, OnDestroy {
  @ViewChild('animationHost') private animationHost?: ElementRef<HTMLElement>;

  loginForm!: ReturnType<FormBuilder['group']>;
  private animation?: AnimationItem;
  private destroyed = false;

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
    void this.loadAnimation();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.animation?.destroy();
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
      path: '/animations/login-character.json'
    });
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
      error: () => {
        this.error.set('Invalid phone number or password');
        this.isLoading.set(false);
      }
    });
  }
}
