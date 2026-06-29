import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required, submit, validate } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ApiUsersService } from '../../service/api-user.service';

interface ProfileFormModel {
  fullName: string;
  email: string;
  avatarUrl: string;
}

@Component({
  selector: 'adm-admin-profile-form',
  imports: [HlmDialogImports, HlmInputImports, HlmFieldImports, HlmButtonImports, HlmSpinnerImports, TranslocoModule, FormField, FormRoot],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'users.overviewPage.profileDialog'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t('description') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'users.overviewPage.profileDialog'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(420px,80vh)]"
      [formRoot]="profileForm"
    >
      <hlm-field>
        <hlm-field-label>{{ t('label.fullName') }}</hlm-field-label>
        <input hlmInput [formField]="profileForm.fullName" [placeholder]="t('placeholder.fullName')" />
        @for (error of profileForm.fullName().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.email') }}</hlm-field-label>
        <input hlmInput type="email" [formField]="profileForm.email" [placeholder]="t('placeholder.email')" />
        @for (error of profileForm.email().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.avatarUrl') }}</hlm-field-label>
        <input hlmInput [formField]="profileForm.avatarUrl" [placeholder]="t('placeholder.avatarUrl')" />
      </hlm-field>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="profileForm().submitting()">
        @if (profileForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class AdminProfileForm {
  private readonly _apiUsersService = inject(ApiUsersService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  protected readonly ctx = injectBrnDialogContext<{ userId: string; fullName: string; email?: string | null; avatarUrl?: string | null }>();

  private readonly _model = signal<ProfileFormModel>({
    fullName: this.ctx.fullName ?? '',
    email: this.ctx.email ?? '',
    avatarUrl: this.ctx.avatarUrl ?? '',
  });

  protected readonly profileForm = form(this._model, (schema) => {
    required(schema.fullName);
    validate(schema.email, ({ value }) => {
      if (!value()) {
        return null;
      }

      return email(schema.email);
    });
  });

  onSubmit() {
    submit(this.profileForm, async () => {
      this._apiUsersService
        .updateUserProfile(this.ctx.userId, {
          fullName: this.profileForm.fullName().value(),
          email: this.profileForm.email().value().trim() || null,
          avatarUrl: this.profileForm.avatarUrl().value().trim() || null,
        })
        .subscribe({
          next: () => {
            toast.success(this._transloco.translate('users.overviewPage.profileDialog.success'));
            this._dialogRef.close(true);
          },
          error: () => {
            toast.error(this._transloco.translate('users.overviewPage.profileDialog.failure'));
          },
        });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }
}
