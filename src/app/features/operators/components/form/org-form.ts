import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { CreateOrgPayload } from '@shared/models/organization';
import { OrganizationsService } from '../../service/organizations-service';

interface OrgFormModel {
  name: string;
  regNumber: string;
  phone: string;
  address: string;
}

@Component({
  selector: 'adm-org-form',
  imports: [
    HlmDialogImports,
    HlmInputImports,
    HlmFieldImports,
    HlmButtonImports,
    HlmSpinnerImports,
    TranslocoModule,
    FormField,
    FormRoot,
  ],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'operators.orgForm'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t('description') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'operators.orgForm'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(560px,80vh)]"
      [formRoot]="orgForm"
    >
      <hlm-field>
        <hlm-field-label>{{ t('label.name') }}</hlm-field-label>
        <input hlmInput [formField]="orgForm.name" [placeholder]="t('placeholder.name')" />
        @for (error of orgForm.name().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.regNumber') }}</hlm-field-label>
        <input hlmInput [formField]="orgForm.regNumber" [placeholder]="t('placeholder.regNumber')" />
        @for (error of orgForm.regNumber().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.phone') }}</hlm-field-label>
        <input hlmInput [formField]="orgForm.phone" [placeholder]="t('placeholder.phone')" />
        @for (error of orgForm.phone().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.address') }}</hlm-field-label>
        <input hlmInput [formField]="orgForm.address" [placeholder]="t('placeholder.address')" />
        @for (error of orgForm.address().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="orgForm().submitting()">
        @if (orgForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class OrgForm {
  private readonly _orgsService = inject(OrganizationsService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);

  private readonly _model = signal<OrgFormModel>({ name: '', regNumber: '', phone: '', address: '' });

  protected readonly orgForm = form(this._model, (schema) => {
    required(schema.name);
    required(schema.regNumber);
    required(schema.phone);
    required(schema.address);
  });

  onSubmit() {
    submit(this.orgForm, async () => {
      const payload: CreateOrgPayload = {
        name: this.orgForm.name().value(),
        type: 'BUS_COMPANY',
        regNumber: this.orgForm.regNumber().value(),
        phone: this.orgForm.phone().value(),
        address: this.orgForm.address().value(),
      };

      this._orgsService.createOrganization(payload).subscribe({
        next: () => {
          toast.success(this._transloco.translate('operators.toast.orgCreated'));
          this._dialogRef.close(true);
        },
        error: () => {
          toast.error(this._transloco.translate('operators.toast.orgCreateFailed'));
        },
      });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }
}
