import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ApiUsersService } from '../../service/api-user.service';

interface PasswordFormModel {
  newPassword: string;
}

@Component({
  selector: 'adm-admin-password-form',
  imports: [HlmDialogImports, HlmInputImports, HlmFieldImports, HlmButtonImports, HlmSpinnerImports, TranslocoModule, FormField, FormRoot],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'users.overviewPage.passwordDialog'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t('description', { name: ctx.fullName }) }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'users.overviewPage.passwordDialog'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(360px,80vh)]"
      [formRoot]="passwordForm"
    >
      <hlm-field>
        <hlm-field-label>{{ t('label.newPassword') }}</hlm-field-label>
        <input hlmInput type="password" [formField]="passwordForm.newPassword" [placeholder]="t('placeholder.newPassword')" />
        @for (error of passwordForm.newPassword().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="passwordForm().submitting()">
        @if (passwordForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class AdminPasswordForm {
  private readonly _apiUsersService = inject(ApiUsersService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  protected readonly ctx = injectBrnDialogContext<{ userId: string; fullName: string }>();

  private readonly _model = signal<PasswordFormModel>({
    newPassword: '',
  });

  protected readonly passwordForm = form(this._model, (schema) => {
    required(schema.newPassword);
  });

  onSubmit() {
    submit(this.passwordForm, async () => {
      this._apiUsersService.updateUserPassword(this.ctx.userId, this.passwordForm.newPassword().value()).subscribe({
        next: () => {
          toast.success(this._transloco.translate('users.overviewPage.passwordDialog.success'));
          this._dialogRef.close(true);
        },
        error: () => {
          toast.error(this._transloco.translate('users.overviewPage.passwordDialog.failure'));
        },
      });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }
}
