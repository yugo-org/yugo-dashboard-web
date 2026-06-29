import { Component, DestroyRef, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { OrgMember } from '@shared/models/organization';
import { type CellContext, injectFlexRenderContext } from '@tanstack/angular-table';
import { OrganizationsService } from '../../service/organizations.service';

@Component({
  selector: 'adm-member-action-dropdown',
  imports: [HlmButtonImports, NgIcon, HlmDropdownMenuImports, HlmAlertDialogImports, TranslocoModule],
  providers: [provideIcons({ lucideEllipsisVertical })],
  template: `
    <button
      type="button"
      hlmBtn
      variant="ghost"
      size="icon"
      align="end"
      [attr.aria-label]="_transloco.translate('operators.memberActions.openMenu')"
      [hlmDropdownMenuTrigger]="menu"
    >
      <ng-icon name="lucideEllipsisVertical" />
    </button>

    <ng-template #menu>
      <hlm-dropdown-menu>
        <hlm-dropdown-menu-group>
          <button
            type="button"
            variant="destructive"
            hlmDropdownMenuItem
            [hlmAlertDialogTriggerFor]="confirmDialog"
          >
            <ng-container *transloco="let t; prefix: 'operators.memberActions'">
              {{ t('remove') }}
            </ng-container>
          </button>
        </hlm-dropdown-menu-group>
      </hlm-dropdown-menu>
    </ng-template>

    <hlm-alert-dialog #confirmDialog>
      <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
        <hlm-alert-dialog-header *transloco="let t; prefix: 'operators.memberActions'">
          <h2 hlmAlertDialogTitle>{{ t('confirmTitle') }}</h2>
          <p hlmAlertDialogDescription>{{ t('confirmMessage') }}</p>
        </hlm-alert-dialog-header>
        <hlm-alert-dialog-footer *transloco="let t; prefix: 'buttons'">
          <button type="button" hlmAlertDialogCancel>{{ t('cancel') }}</button>
          <button type="button" hlmAlertDialogAction (click)="removeMember(); ctx.close()">
            {{ t('confirm') }}
          </button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
export class MemberActionDropdown {
  private readonly _orgsService = inject(OrganizationsService);
  protected readonly _transloco = inject(TranslocoService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _context = injectFlexRenderContext<CellContext<DataTableFeatures, OrgMember, unknown>>();

  public readonly orgId = input.required<string>();
  public readonly onSuccess = input<() => void>();

  removeMember() {
    const member = this._context.row.original;

    this._orgsService
      .removeOrgMember(this.orgId(), member.userId)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success(this._transloco.translate('operators.toast.memberRemoved'));
          const refresh = this.onSuccess();
          if (refresh) refresh();
        },
        error: () => {
          toast.error(this._transloco.translate('operators.toast.memberRemoveFailed'));
        },
      });
  }
}
