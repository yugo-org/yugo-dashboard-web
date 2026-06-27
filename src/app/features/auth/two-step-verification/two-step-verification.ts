import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { normalizeNepalPhoneNumber } from '@core/auth/phone.util';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { BrnInputOtp } from '@spartan-ng/brain/input-otp';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmInputOtpImports } from '@spartan-ng/helm/input-otp';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthLayout } from '../layout';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'adm-two-step-verification',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmInputOtpImports,
    HlmSpinnerImports,
    HlmAlertImports,
    HlmCard,
    TranslocoModule,
    AuthLayout,
    BrnInputOtp,
    NgIcon,
  ],
  providers: [provideIcons({ lucideCircleCheck })],
  templateUrl: './two-step-verification.html',
})
export default class TwoStepVerification {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly isBusy = signal(false);
  protected readonly verified = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly verificationForm = this.fb.group({
    recipient: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
    otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  get recipientError(): string | null {
    return this.controlError('recipient', {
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

  normalizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = normalizeNepalPhoneNumber(input.value);
    input.value = normalized;
    this.verificationForm.get('recipient')?.setValue(normalized, { emitEvent: false });
  }

  async sendOtp(): Promise<void> {
    const recipient = normalizeNepalPhoneNumber(this.verificationForm.get('recipient')?.value ?? '');
    if (!this.verificationForm.get('recipient')?.valid) {
      this.verificationForm.get('recipient')?.markAsTouched();
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.sendOtp({ recipient, type: 'PHONE' }));
      toast.success('OTP sent', { description: `A verification code was sent to +977${recipient}.` });
    } catch (error) {
      this.error.set(this.messageFromError(error, 'Unable to send the OTP.'));
      toast.error('OTP send failed', {
        description: this.error() ?? 'Unable to send the OTP.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  async verifyOtp(): Promise<void> {
    this.verificationForm.markAllAsTouched();
    if (this.verificationForm.invalid) {
      return;
    }

    const { recipient: rawRecipient, otp } = this.verificationForm.getRawValue();
    const recipient = normalizeNepalPhoneNumber(rawRecipient ?? '');
    if (!recipient || !otp) {
      return;
    }

    this.isBusy.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.authService.verifyOtp({ recipient, code: otp, type: 'PHONE' }));
      this.verified.set(true);
      toast.success('OTP verified');
      await this.router.navigate(['/signup'], { queryParams: { phone: recipient } });
    } catch (error) {
      this.error.set(this.messageFromError(error, 'OTP verification failed.'));
      toast.error('Verification failed', {
        description: this.error() ?? 'OTP verification failed.',
      });
    } finally {
      this.isBusy.set(false);
    }
  }

  private controlError(controlName: string, messages: Record<string, string>): string | null {
    const control = this.verificationForm.get(controlName);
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
