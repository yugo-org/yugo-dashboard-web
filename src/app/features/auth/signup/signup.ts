import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { UserType } from '@core/auth/auth.models';
import { normalizeNepalPhoneNumber } from '@core/auth/phone.util';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthLayout } from '../layout';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'adm-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    NgIcon,
    HlmFieldImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSpinnerImports,
    HlmInputGroupImports,
    TranslocoModule,
    HlmCard,
    AuthLayout,
  ],
  providers: [
    provideIcons({
      lucideEye,
      lucideEyeOff,
    }),
  ],
  templateUrl: './signup.html',
})
export default class Signup {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly showConfirmPassword = signal(false);
  protected readonly otpSent = signal(false);
  protected readonly otpVerified = signal(false);
  protected readonly isBusy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly signupForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
    userType: ['REGULAR' as UserType, [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
    otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  get fullNameError(): string | null {
    return this.controlError('fullName', {
      required: 'Full name is required',
      minlength: 'Full name must be at least 2 characters',
    });
  }

  get phoneError(): string | null {
    return this.controlError('phone', {
      required: 'Phone number is required',
      pattern: 'Enter a 10 digit Nepal number starting with 97 or 98',
    });
  }

  get passwordError(): string | null {
    return this.controlError('password', {
      required: 'Password is required',
      minlength: 'Password must be at least 6 characters',
    });
  }

  get confirmPasswordError(): string | null {
    const control = this.signupForm.get('confirmPassword');
    const password = this.signupForm.get('password')?.value;
    if (!control || !this.shouldShowError(control)) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Confirm your password';
    }
    if (control.value !== password) {
      return 'Passwords do not match';
    }
    return null;
  }

  get otpError(): string | null {
    return this.controlError('otp', {
      required: 'OTP is required',
      minlength: 'OTP must be 6 digits',
      maxlength: 'OTP must be 6 digits',
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((value) => !value);
  }

  normalizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = normalizeNepalPhoneNumber(input.value);
    input.value = normalized;
    this.signupForm.get('phone')?.setValue(normalized, { emitEvent: false });
  }

  async sendOtp(): Promise<void> {
    const phone = normalizeNepalPhoneNumber(this.signupForm.get('phone')?.value ?? '');
    if (!this.signupForm.get('phone')?.valid) {
      this.signupForm.get('phone')?.markAsTouched();
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.sendOtp({ recipient: phone, type: 'PHONE' }));
      this.otpSent.set(true);
      toast.success('OTP sent', {
        description: `A verification code was sent to +977${phone}.`,
      });
    } catch (error) {
      this.error.set(this.messageFromError(error, 'Unable to send OTP.'));
      toast.error('OTP send failed', {
        description: this.error() ?? 'Unable to send OTP.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  async verifyOtp(): Promise<void> {
    const phone = normalizeNepalPhoneNumber(this.signupForm.get('phone')?.value ?? '');
    const otp = this.signupForm.get('otp')?.value ?? '';
    if (!this.signupForm.get('otp')?.valid) {
      this.signupForm.get('otp')?.markAsTouched();
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.verifyOtp({ recipient: phone, code: otp, type: 'PHONE' }));
      this.otpVerified.set(true);
      toast.success('OTP verified', {
        description: 'You can now create the account.',
      });
    } catch (error) {
      this.error.set(this.messageFromError(error, 'OTP verification failed.'));
      toast.error('OTP verification failed', {
        description: this.error() ?? 'OTP verification failed.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  async onSignup(): Promise<void> {
    this.signupForm.markAllAsTouched();
    if (this.signupForm.invalid) {
      return;
    }

    if (!this.otpVerified()) {
      this.error.set('Verify the OTP before creating the account.');
      return;
    }

    if (this.signupForm.get('password')?.value !== this.signupForm.get('confirmPassword')?.value) {
      this.error.set('Passwords do not match.');
      return;
    }

    const { fullName, phone, password, userType } = this.signupForm.getRawValue();
    if (!fullName || !phone || !password || !userType) {
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(
        this.authService.register({
          fullName,
          phone,
          password,
          userType,
        })
      );
      toast.success('Account created', {
        description: 'You can sign in now.',
      });
      await this.router.navigate(['/login']);
    } catch (error) {
      this.error.set(this.messageFromError(error, 'Unable to create the account.'));
      toast.error('Signup failed', {
        description: this.error() ?? 'Unable to create the account.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  private shouldShowError(control: AbstractControl | null): boolean {
    return !!control && (control.touched || control.dirty);
  }

  private controlError(controlName: string, messages: Record<string, string>): string | null {
    const control = this.signupForm.get(controlName);
    if (!control || !this.shouldShowError(control)) {
      return null;
    }
    for (const [key, value] of Object.entries(messages)) {
      if (control.hasError(key)) {
        return value;
      }
    }
    return null;
  }

  private messageFromError(error: unknown, fallback: string): string {
    if (typeof error === 'string') {
      return error;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return fallback;
  }
}
