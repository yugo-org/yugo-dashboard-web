import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit, validate } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { OrgRole, ORG_ROLES } from '@shared/models/organization';
import { OrganizationsService } from '../../service/organizations.service';

interface OperatorFormModel {
  fullName: string;
  phone: string;
  password: string;
  orgRole: OrgRole | null;
}

@Component({
  selector: 'adm-operator-form',
  imports: [
    HlmDialogImports,
    HlmInputImports,
    HlmFieldImports,
    HlmButtonImports,
    HlmSpinnerImports,
    HlmSelectImports,
    TranslocoModule,
    FormField,
    FormRoot,
  ],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'operators.operatorForm'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t('description') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'operators.operatorForm'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(560px,80vh)]"
      [formRoot]="operatorForm"
    >
      <hlm-field>
        <hlm-field-label>{{ t('label.fullName') }}</hlm-field-label>
        <input hlmInput [formField]="operatorForm.fullName" [placeholder]="t('placeholder.fullName')" />
        @for (error of operatorForm.fullName().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.phone') }}</hlm-field-label>
        <input hlmInput type="tel" [formField]="operatorForm.phone" [placeholder]="t('placeholder.phone')" />
        @for (error of operatorForm.phone().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.password') }}</hlm-field-label>
        <input hlmInput type="password" [formField]="operatorForm.password" />
        @for (error of operatorForm.password().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.orgRole') }}</hlm-field-label>
        <hlm-select class="text-start" [formField]="operatorForm.orgRole">
          <hlm-select-trigger class="w-full">
            <hlm-select-placeholder>{{ t('placeholder.orgRole') }}</hlm-select-placeholder>
          </hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal>
            @for (role of orgRoles; track role) {
              <hlm-select-item [value]="role">{{ translateRole(role) }}</hlm-select-item>
            }
          </hlm-select-content>
        </hlm-select>
        @for (error of operatorForm.orgRole().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="operatorForm().submitting()">
        @if (operatorForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class OperatorForm {
  private readonly _orgsService = inject(OrganizationsService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _ctx = injectBrnDialogContext<{ orgId: string }>();

  protected readonly orgRoles = ORG_ROLES;

  private readonly _model = signal<OperatorFormModel>({ fullName: '', phone: '', password: '', orgRole: null });

  protected readonly operatorForm = form(this._model, (schema) => {
    required(schema.fullName);
    required(schema.phone);
    required(schema.password);
    required(schema.orgRole);
    validate(schema.phone, ({ value }) => {
      const v = value();
      if (!v) return null;
      return /^9[78]\d{8}$/.test(v) ? null : { kind: 'invalid' };
    });
    validate(schema.password, ({ value }) => {
      const v = value();
      if (!v) return null;
      return v.length >= 6 ? null : { kind: 'invalid' };
    });
  });

  onSubmit() {
    submit(this.operatorForm, async () => {
      this._orgsService
        .createOperator({
          fullName: this.operatorForm.fullName().value(),
          phone: this.operatorForm.phone().value(),
          password: this.operatorForm.password().value(),
          orgId: this._ctx.orgId,
          orgRole: this.operatorForm.orgRole().value() as OrgRole,
        })
        .subscribe({
          next: () => {
            toast.success(this._transloco.translate('operators.toast.operatorCreated'));
            this._dialogRef.close(true);
          },
          error: () => {
            toast.error(this._transloco.translate('operators.toast.operatorCreateFailed'));
          },
        });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }

  protected translateRole(role: OrgRole): string {
    return this._transloco.translate(`operators.orgRoles.${role}`);
  }
}
