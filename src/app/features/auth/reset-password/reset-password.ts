import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { normalizeNepalPhoneNumber } from '@core/auth/phone.util';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthLayout } from '../layout';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'adm-forget-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    NgIcon,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmSpinnerImports,
    HlmAlertImports,
    TranslocoModule,
    HlmCard,
    AuthLayout,
  ],
  providers: [provideIcons({ lucideCircleCheck, lucideEye, lucideEyeOff })],
  templateUrl: './reset-password.html',
})
export default class ResetPassword {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showAlert = signal(false);
  protected readonly isBusy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly otpRequested = signal(false);
  protected readonly showPassword = signal(false);

  protected readonly resetPasswordForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
    otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  get phoneError(): string | null {
    return this.controlError('phone', {
      required: 'Phone number is required',
      pattern: 'Enter a 10 digit Nepal number starting with 97 or 98',
    });
  }

  get otpError(): string | null {
    return this.controlError('otp', {
      required: 'OTP is required',
      minlength: 'OTP must be 6 digits',
      maxlength: 'OTP must be 6 digits',
    });
  }

  get passwordError(): string | null {
    return this.controlError('newPassword', {
      required: 'New password is required',
      minlength: 'Password must be at least 6 characters',
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  normalizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = normalizeNepalPhoneNumber(input.value);
    input.value = normalized;
    this.resetPasswordForm.get('phone')?.setValue(normalized, { emitEvent: false });
  }

  async sendResetOtp(): Promise<void> {
    const phone = normalizeNepalPhoneNumber(this.resetPasswordForm.get('phone')?.value ?? '');
    if (!this.resetPasswordForm.get('phone')?.valid) {
      this.resetPasswordForm.get('phone')?.markAsTouched();
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.requestPasswordReset(phone));
      this.otpRequested.set(true);
      toast.success('OTP sent', {
        description: `A password reset code was sent to +977${phone}.`,
      });
    } catch (error) {
      this.error.set(this.messageFromError(error, 'Unable to request a password reset OTP.'));
      toast.error('Reset request failed', {
        description: this.error() ?? 'Unable to request a password reset OTP.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  async onSubmit(): Promise<void> {
    this.resetPasswordForm.markAllAsTouched();
    if (this.resetPasswordForm.invalid) {
      return;
    }

    const { phone: rawPhone, otp, newPassword } = this.resetPasswordForm.getRawValue();
    const phone = normalizeNepalPhoneNumber(rawPhone ?? '');
    if (!phone || !otp || !newPassword) {
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.resetPassword({ phone, otp, newPassword }));
      this.showAlert.set(true);
      toast.success('Password updated', {
        description: 'You can sign in with the new password now.',
      });
      await this.router.navigate(['/login']);
    } catch (error) {
      this.error.set(this.messageFromError(error, 'Unable to reset the password.'));
      toast.error('Reset failed', {
        description: this.error() ?? 'Unable to reset the password.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  private controlError(controlName: string, messages: Record<string, string>): string | null {
    const control = this.resetPasswordForm.get(controlName);
    if (!control || !(control.touched || control.dirty)) {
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
    if (error instanceof Error) {
      return error.message;
    }
    return fallback;
  }
}
