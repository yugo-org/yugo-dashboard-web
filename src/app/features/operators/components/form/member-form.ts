import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { OrgMemberRole, ORG_MEMBER_ROLES } from '@shared/models/organization';
import { OrganizationsService } from '../../service/organizations.service';

interface MemberFormModel {
  userId: string;
  orgRole: OrgMemberRole | null;
}

@Component({
  selector: 'adm-member-form',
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
    <hlm-dialog-header *transloco="let t; prefix: 'operators.memberForm'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t('description') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'operators.memberForm'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(480px,80vh)]"
      [formRoot]="memberForm"
    >
      <hlm-field>
        <hlm-field-label>{{ t('label.userId') }}</hlm-field-label>
        <input hlmInput [formField]="memberForm.userId" [placeholder]="t('placeholder.userId')" />
        @for (error of memberForm.userId().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.orgRole') }}</hlm-field-label>
        <hlm-select class="text-start" [formField]="memberForm.orgRole">
          <hlm-select-trigger class="w-full">
            <hlm-select-placeholder>{{ t('placeholder.orgRole') }}</hlm-select-placeholder>
          </hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal>
            @for (role of orgRoles; track role) {
              <hlm-select-item [value]="role">{{ translateRole(role) }}</hlm-select-item>
            }
          </hlm-select-content>
        </hlm-select>
        @for (error of memberForm.orgRole().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="memberForm().submitting()">
        @if (memberForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class MemberForm {
  private readonly _orgsService = inject(OrganizationsService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _ctx = injectBrnDialogContext<{ orgId: string }>();

  protected readonly orgRoles = ORG_MEMBER_ROLES;

  private readonly _model = signal<MemberFormModel>({ userId: '', orgRole: null });

  protected readonly memberForm = form(this._model, (schema) => {
    required(schema.userId);
    required(schema.orgRole);
  });

  onSubmit() {
    submit(this.memberForm, async () => {
      this._orgsService
        .addOrgMember(this._ctx.orgId, {
          userId: this.memberForm.userId().value(),
          orgRole: this.memberForm.orgRole().value() as OrgMemberRole,
        })
        .subscribe({
          next: () => {
            toast.success(this._transloco.translate('operators.toast.memberAdded'));
            this._dialogRef.close(true);
          },
          error: () => {
            toast.error(this._transloco.translate('operators.toast.memberAddFailed'));
          },
        });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }

  protected translateRole(role: OrgMemberRole): string {
    return this._transloco.translate(`operators.orgRoles.${role}`);
  }
}
