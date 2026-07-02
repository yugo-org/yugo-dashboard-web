import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { AuthUser } from '@core/auth/auth.models';
import { normalizeNepalPhoneNumber } from '@core/auth/phone.util';
import { VerificationService } from '@core/services/verification.service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBadgeCheck,
  lucideCircleCheck,
  lucideFileCheck,
  lucideKeyRound,
  lucidePhone,
  lucideSend,
  lucideShieldCheck,
  lucideTrash2,
  lucideUpload,
  lucideUser,
} from '@ng-icons/lucide';
import { DOCUMENT_TYPES, DocumentType, KYC_REQUEST_TYPES, VerificationRequestType } from '@shared/models/verification';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'yugo-profile-page',
  imports: [
    FormsModule,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    HlmSpinnerImports,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideUser,
      lucidePhone,
      lucideBadgeCheck,
      lucideShieldCheck,
      lucideKeyRound,
      lucideFileCheck,
      lucideUpload,
      lucideCircleCheck,
      lucideTrash2,
      lucideSend,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'profile'" class="@container/main flex flex-1 flex-col gap-6">
      <header class="flex flex-col gap-3 border-b pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-2xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <a routerLink="/dashboard" hlmBtn variant="outline" size="sm">{{ t('back') }}</a>
      </header>

      <!-- Identity -->
      <section hlmCard>
        <div hlmCardContent class="pt-6">
          @if (profile(); as user) {
            <div class="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <img class="border-border size-20 rounded-2xl border" [src]="avatarUrl(user.fullName)" [alt]="user.fullName" />
              <div class="flex flex-1 flex-col gap-2">
                <h2 class="text-xl font-semibold">{{ user.fullName }}</h2>
                <div class="flex flex-wrap items-center gap-2">
                  <span hlmBadge variant="outline">{{ user.role }}</span>
                  <span hlmBadge variant="secondary">{{ userTypeLabel(user.userType, t) }}</span>
                  @if (user.isActive) {
                    <span hlmBadge>{{ t('status.active') }}</span>
                  } @else {
                    <span hlmBadge variant="secondary">{{ t('status.inactive') }}</span>
                  }
                </div>
              </div>
            </div>

            <div class="mt-6 grid grid-cols-1 gap-4 @xl/main:grid-cols-2">
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                  <ng-icon name="lucidePhone" size="14px" />
                  {{ t('fields.phone') }}
                </div>
                <p class="mt-2 text-base font-semibold">+977{{ user.phone }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                  <ng-icon name="lucideShieldCheck" size="14px" />
                  {{ t('fields.verification') }}
                </div>
                <p class="mt-2 text-base font-semibold">
                  {{ user.userVerificationStatus || t('fields.verificationUnknown') }}
                </p>
              </div>
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                  <ng-icon name="lucideBadgeCheck" size="14px" />
                  {{ t('fields.userType') }}
                </div>
                <p class="mt-2 text-base font-semibold">{{ userTypeLabel(user.userType, t) }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                  <ng-icon name="lucideUser" size="14px" />
                  {{ t('fields.userId') }}
                </div>
                <p class="mt-2 font-mono text-xs break-all">{{ user.id }}</p>
              </div>
            </div>
          } @else {
            <div class="flex justify-center py-12"><hlm-spinner class="size-6" /></div>
          }
        </div>
      </section>

      <!-- Change password -->
      <section hlmCard>
        <div hlmCardHeader class="flex flex-row items-center gap-2 border-b">
          <ng-icon name="lucideKeyRound" size="18px" />
          <h2 hlmCardTitle class="text-sm font-medium">{{ t('password.title') }}</h2>
        </div>
        <div hlmCardContent class="pt-4">
          <p class="text-muted-foreground mb-4 text-xs">{{ t('password.hint') }}</p>

          @if (!otpSent()) {
            <button type="button" hlmBtn variant="outline" (click)="requestOtp()" [disabled]="busy()">
              @if (busy()) {
                <hlm-spinner class="mr-1.5 size-4" />
              }
              {{ t('password.request') }}
            </button>
          } @else {
            <div class="flex max-w-md flex-col gap-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-medium">{{ t('password.otpLabel') }}</label>
                <input
                  hlmInput
                  inputmode="numeric"
                  maxlength="6"
                  [placeholder]="t('password.otpPlaceholder')"
                  [(ngModel)]="otp"
                  [disabled]="busy()"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-medium">{{ t('password.newLabel') }}</label>
                <input
                  hlmInput
                  type="password"
                  [placeholder]="t('password.newPlaceholder')"
                  [(ngModel)]="newPassword"
                  [disabled]="busy()"
                />
                <p class="text-muted-foreground text-[11px]">{{ t('password.minHint') }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" hlmBtn (click)="submitPassword()" [disabled]="busy() || !passwordValid()">
                  @if (busy()) {
                    <hlm-spinner class="mr-1.5 size-4" />
                  }
                  {{ t('password.submit') }}
                </button>
                <button type="button" hlmBtn variant="ghost" (click)="requestOtp()" [disabled]="busy()">
                  {{ t('password.resend') }}
                </button>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- KYC / Identity verification -->
      <section hlmCard>
        <div hlmCardHeader class="flex flex-row items-center gap-2 border-b">
          <ng-icon name="lucideFileCheck" size="18px" />
          <h2 hlmCardTitle class="text-sm font-medium">{{ t('kyc.title') }}</h2>
        </div>
        <div hlmCardContent class="pt-4">
          @if (isVerified()) {
            <div class="text-success flex items-center gap-2">
              <ng-icon name="lucideCircleCheck" size="18px" />
              <span class="text-sm font-medium">{{ t('kyc.verified') }}</span>
            </div>
          } @else if (kycSubmitted()) {
            <div class="flex items-center gap-2">
              <ng-icon name="lucideCircleCheck" size="18px" />
              <span class="text-sm font-medium">{{ t('kyc.pending') }}</span>
            </div>
          } @else {
            <p class="text-muted-foreground mb-5 text-xs">{{ t('kyc.hint') }}</p>

            <div class="flex max-w-xl flex-col gap-6">
              <!-- Request type -->
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-medium">{{ t('kyc.requestTypeLabel') }}</label>
                <select
                  hlmInput
                  class="w-full"
                  [value]="kycRequestType()"
                  (change)="kycRequestType.set($any($event.target).value)"
                  [disabled]="kycSubmitting()"
                >
                  @for (rt of requestTypes; track rt) {
                    <option [value]="rt">{{ t('kyc.requestTypes.' + rt) }}</option>
                  }
                </select>
                <p class="text-muted-foreground text-[11px]">{{ t('kyc.requestTypeHint') }}</p>
              </div>

              <!-- Step 1: upload documents -->
              <div class="flex flex-col gap-3 rounded-lg border p-4">
                <div class="flex items-center gap-2">
                  <span
                    class="bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full text-[11px] font-bold"
                    >1</span
                  >
                  <p class="text-sm font-semibold">{{ t('kyc.step1.title') }}</p>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-medium">{{ t('kyc.docTypeLabel') }}</label>
                  <select
                    hlmInput
                    class="w-full"
                    [value]="kycDocType()"
                    (change)="kycDocType.set($any($event.target).value)"
                    [disabled]="kycUploading()"
                  >
                    @for (dt of documentTypes; track dt) {
                      <option [value]="dt">{{ t('kyc.docTypes.' + dt) }}</option>
                    }
                  </select>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-medium">{{ t('kyc.fileLabel') }}</label>
                  <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      hlmInput
                      type="file"
                      accept="image/*,application/pdf"
                      class="w-full"
                      (change)="onFileSelected($event)"
                      [disabled]="kycUploading()"
                    />
                    <button
                      type="button"
                      hlmBtn
                      variant="outline"
                      class="sm:w-auto"
                      (click)="uploadDocument()"
                      [disabled]="kycUploading() || !kycFile()"
                    >
                      @if (kycUploading()) {
                        <hlm-spinner class="mr-1.5 size-4" />
                      } @else {
                        <ng-icon name="lucideUpload" class="mr-1.5" size="14px" />
                      }
                      {{ t('kyc.upload') }}
                    </button>
                  </div>
                </div>

                @if (kycDocs().length > 0) {
                  <div class="flex flex-col gap-2">
                    <p class="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
                      {{ t('kyc.uploaded') }} ({{ kycDocs().length }})
                    </p>
                    <ul class="flex flex-col gap-2">
                      @for (doc of kycDocs(); track doc.id) {
                        <li class="flex items-center justify-between rounded-md border px-3 py-2">
                          <div class="flex items-center gap-2">
                            <ng-icon name="lucideFileCheck" class="text-success" size="15px" />
                            <span class="text-sm font-medium">{{ t('kyc.docTypes.' + doc.docType) }}</span>
                          </div>
                          <button
                            type="button"
                            hlmBtn
                            variant="ghost"
                            size="icon-sm"
                            (click)="removeDoc(doc.id)"
                            [disabled]="kycSubmitting()"
                          >
                            <ng-icon name="lucideTrash2" size="14px" />
                          </button>
                        </li>
                      }
                    </ul>
                  </div>
                }
              </div>

              <!-- Step 2: submit -->
              <div class="flex flex-col gap-3 rounded-lg border p-4">
                <div class="flex items-center gap-2">
                  <span
                    class="bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full text-[11px] font-bold"
                    >2</span
                  >
                  <p class="text-sm font-semibold">{{ t('kyc.step2.title') }}</p>
                </div>
                <p class="text-muted-foreground text-xs">
                  {{ kycDocs().length === 0 ? t('kyc.step2.needDocs') : t('kyc.step2.ready') }}
                </p>
                <button
                  type="button"
                  hlmBtn
                  class="self-start"
                  (click)="submitVerification()"
                  [disabled]="kycSubmitting() || kycDocs().length === 0"
                >
                  @if (kycSubmitting()) {
                    <hlm-spinner class="mr-1.5 size-4" />
                  } @else {
                    <ng-icon name="lucideSend" class="mr-1.5" size="14px" />
                  }
                  {{ t('kyc.submit') }}
                </button>
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class ProfilePage {
  private readonly _auth = inject(AuthService);
  private readonly _verification = inject(VerificationService);

  protected readonly documentTypes = DOCUMENT_TYPES;
  protected readonly requestTypes = KYC_REQUEST_TYPES;

  protected readonly otpSent = signal(false);
  protected readonly busy = signal(false);
  protected readonly otp = signal('');
  protected readonly newPassword = signal('');

  // KYC state
  protected readonly kycRequestType = signal<VerificationRequestType>('IDENTITY_VERIFICATION');
  protected readonly kycDocType = signal<DocumentType>('CITIZENSHIP');
  protected readonly kycFile = signal<File | null>(null);
  protected readonly kycUploading = signal(false);
  protected readonly kycSubmitting = signal(false);
  protected readonly kycDocs = signal<{ id: string; docType: DocumentType }[]>([]);
  protected readonly kycSubmitted = signal(false);

  private readonly meResource = rxResource({
    stream: () => this._auth.fetchCurrentUser().pipe(catchError(() => of(null))),
  });

  protected readonly profile = computed<AuthUser | null>(() => this.meResource.value() ?? this._auth.currentUser());

  protected readonly passwordValid = computed(() => this.otp().trim().length === 6 && this.newPassword().length >= 6);

  private get phone(): string {
    return normalizeNepalPhoneNumber(this.profile()?.phone ?? '');
  }

  avatarUrl(name: string): string {
    return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`;
  }

  userTypeLabel(type: string, t: (key: string) => string): string {
    const label = t(`userType.${type}`);
    return label.startsWith('userType.') ? type : label;
  }

  requestOtp(): void {
    const phone = this.phone;
    if (!phone) {
      return;
    }
    this.busy.set(true);
    this._auth.requestPasswordReset(phone).subscribe({
      next: () => {
        this.busy.set(false);
        this.otpSent.set(true);
        toast.success('OTP sent', { description: `Verification code sent to +977${phone}.` });
      },
      error: () => {
        this.busy.set(false);
        toast.error('Could not send OTP');
      },
    });
  }

  submitPassword(): void {
    if (!this.passwordValid()) {
      return;
    }
    this.busy.set(true);
    this._auth.resetPassword({ phone: this.phone, otp: this.otp().trim(), newPassword: this.newPassword() }).subscribe({
      next: () => {
        this.busy.set(false);
        this.otpSent.set(false);
        this.otp.set('');
        this.newPassword.set('');
        toast.success('Password updated');
      },
      error: () => {
        this.busy.set(false);
        toast.error('Password update failed. Check the OTP and try again.');
      },
    });
  }

  // ---- KYC ----

  protected readonly isVerified = computed(() => {
    const status = (this.profile()?.userVerificationStatus ?? '').toUpperCase();
    return status.includes('IDENTITY_VERIFIED') || status === 'VERIFIED' || status === 'KYC_VERIFIED';
  });

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.kycFile.set(input.files?.[0] ?? null);
  }

  uploadDocument(): void {
    const file = this.kycFile();
    const user = this.profile();
    if (!file || !user) {
      return;
    }
    const docType = this.kycDocType();
    this.kycUploading.set(true);
    this._verification
      .uploadDocument({
        userId: user.id,
        documentType: docType,
        file,
        purpose: `KYC — ${this.kycRequestType()}`,
      })
      .subscribe({
        next: (res) => {
          this.kycUploading.set(false);
          if (res?.documentId) {
            this.kycDocs.update((docs) => [...docs, { id: res.documentId, docType }]);
            this.kycFile.set(null);
            toast.success('Document uploaded');
          } else {
            toast.error('Upload succeeded but no document id was returned');
          }
        },
        error: () => {
          this.kycUploading.set(false);
          toast.error('Document upload failed');
        },
      });
  }

  removeDoc(id: string): void {
    this.kycDocs.update((docs) => docs.filter((d) => d.id !== id));
  }

  submitVerification(): void {
    const user = this.profile();
    if (!user || this.kycDocs().length === 0) {
      return;
    }
    this.kycSubmitting.set(true);
    this._verification
      .submitVerification({
        userId: user.id,
        fullName: user.fullName,
        phone: this.phone,
        requestType: this.kycRequestType(),
        documentIds: this.kycDocs().map((d) => d.id),
      })
      .subscribe({
        next: () => {
          this.kycSubmitting.set(false);
          this.kycSubmitted.set(true);
          this.kycDocs.set([]);
          toast.success('Verification request submitted');
        },
        error: () => {
          this.kycSubmitting.set(false);
          toast.error('Could not submit verification request');
        },
      });
  }
}
