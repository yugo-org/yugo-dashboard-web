import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronFirst,
  lucideChevronLast,
  lucideChevronLeft,
  lucideChevronRight,
  lucideEllipsisVertical,
  lucideKeyRound,
  lucidePower,
  lucidePowerOff,
  lucideSearch,
  lucideTrash2,
  lucideUserRoundPen,
  lucideX,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { AdminPasswordForm } from './components/form/admin-password-form';
import { AdminProfileForm } from './components/form/admin-profile-form';
import { ApiUsersService } from './service/api-user.service';
import { ApiUser, UsersFilterParams } from './types';

const USER_ROLES = ['', 'ADMIN', 'PASSENGER', 'OPERATOR'] as const;
const KYC_STATUSES = ['', 'NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'] as const;

@Component({
  selector: 'yugo-users-page',
  imports: [
    RouterLink,
    RouterLinkActive,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmSpinnerImports,
    HlmTableImports,
    FormsModule,
    HlmInput,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideChevronFirst,
      lucideChevronLast,
      lucideChevronLeft,
      lucideChevronRight,
      lucideEllipsisVertical,
      lucideKeyRound,
      lucidePower,
      lucidePowerOff,
      lucideSearch,
      lucideTrash2,
      lucideUserRoundPen,
      lucideX,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'users.overviewPage'" class="@container/main flex flex-1 flex-col gap-4">
      <header class="flex flex-col gap-3 border-b pb-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <nav class="bg-background flex w-fit rounded-md border p-1 text-sm">
          <a
            routerLink="/users"
            routerLinkActive="bg-primary text-primary-foreground"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded px-3 py-1.5 font-medium"
          >
            {{ t('tabs.directory') }}
          </a>
          <a
            routerLink="/users/verification"
            routerLinkActive="bg-primary text-primary-foreground"
            class="rounded px-3 py-1.5 font-medium"
          >
            {{ t('tabs.verification') }}
          </a>
        </nav>
      </header>

      <section hlmCard class="overflow-hidden">
        <div hlmCardContent class="p-0">
          <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <ng-icon name="lucideSearch" class="text-muted-foreground size-4 shrink-0" />
            <input
              hlmInput
              class="h-9 max-w-56 text-sm"
              placeholder="Name..."
              [ngModel]="filterName()"
              (ngModelChange)="onFilterChange('name', $event)"
            />
            <input
              hlmInput
              class="h-9 max-w-44 text-sm"
              placeholder="Phone..."
              [ngModel]="filterPhone()"
              (ngModelChange)="onFilterChange('phone', $event)"
            />
            <select
              hlmInput
              class="h-9 max-w-40 text-sm"
              [ngModel]="filterRole()"
              (ngModelChange)="onFilterChange('role', $event)"
            >
              @for (role of USER_ROLES; track role) {
                <option [value]="role">{{ role || 'All roles' }}</option>
              }
            </select>
            <select
              hlmInput
              class="h-9 max-w-44 text-sm"
              [ngModel]="filterKycStatus()"
              (ngModelChange)="onFilterChange('kycStatus', $event)"
            >
              @for (status of KYC_STATUSES; track status) {
                <option [value]="status">{{ status || 'All KYC' }}</option>
              }
            </select>
            <label class="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                class="size-4 rounded"
                [checked]="filterActive() === true"
                [indeterminate]="filterActive() === undefined"
                (change)="onActiveToggle()"
              />
              Active only
            </label>
            @if (hasActiveFilters()) {
              <button type="button" hlmBtn size="sm" variant="ghost" (click)="clearFilters()">
                <ng-icon name="lucideX" />
                Clear
              </button>
            }
            <span class="text-muted-foreground ml-auto text-sm">{{ totalElements() }} {{ t('countLabel') }}</span>
            @if (usersResource.isLoading()) {
              <hlm-spinner class="size-4" />
            }
          </div>

          @if (usersResource.isLoading() && !users().length) {
            <div class="text-muted-foreground flex items-center gap-3 px-6 py-8 text-sm">
              <hlm-spinner />
              Loading users...
            </div>
          } @else {
            <div hlmTableContainer>
              <table hlmTable>
                <thead hlmTHead>
                  <tr hlmTr>
                    <th hlmTh>{{ t('table.columns.name') }}</th>
                    <th hlmTh>Phone</th>
                    <th hlmTh>{{ t('table.columns.role') }}</th>
                    <th hlmTh>{{ t('table.columns.userType') }}</th>
                    <th hlmTh>Verification</th>
                    <th hlmTh>{{ t('table.columns.status') || 'Status' }}</th>
                    <th hlmTh class="text-right">{{ translateOverviewKey('table.columns.actions', 'Actions') }}</th>
                  </tr>
                </thead>
                <tbody hlmTBody>
                  @for (user of users(); track user.id) {
                    <tr hlmTr class="hover:bg-muted/50 cursor-pointer" (click)="openUser(user.id)">
                      <td hlmTd>
                        <div class="flex flex-col gap-1">
                          <span class="font-medium">{{ user.fullName }}</span>
                          <span class="text-muted-foreground text-xs">{{ user.email || user.id }}</span>
                        </div>
                      </td>
                      <td hlmTd class="font-mono text-sm">{{ user.phone }}</td>
                      <td hlmTd>
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-blue-700]="user.role === 'ADMIN'"
                          [class.text-green-700]="user.role === 'PASSENGER'"
                          [class.text-amber-700]="user.role === 'OPERATOR'"
                        >
                          {{ user.role }}
                        </span>
                      </td>
                      <td hlmTd>
                        <span hlmBadge variant="outline">{{ user.userType || '—' }}</span>
                      </td>
                      <td hlmTd>
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-emerald-700]="user.kycStatus === 'APPROVED'"
                          [class.text-amber-700]="user.kycStatus === 'PENDING'"
                          [class.text-red-700]="user.kycStatus === 'REJECTED'"
                        >
                          {{ user.kycStatus }}
                        </span>
                      </td>
                      <td hlmTd>
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-emerald-700]="user.active"
                          [class.text-amber-700]="!user.active"
                        >
                          {{ user.active ? 'ACTIVE' : 'INACTIVE' }}
                        </span>
                      </td>
                      <td hlmTd (click)="$event.stopPropagation()">
                        <div class="flex justify-end">
                          <button type="button" size="icon-sm" variant="ghost" hlmBtn [hlmDropdownMenuTrigger]="actionsMenu">
                            <ng-icon name="lucideEllipsisVertical" class="size-4" />
                          </button>
                          <ng-template #actionsMenu>
                            <hlm-dropdown-menu>
                              <hlm-dropdown-menu-group>
                                <button type="button" hlmDropdownMenuItem (click)="promptProfileUpdate(user)">
                                  <ng-icon name="lucideUserRoundPen" class="mr-2 size-4" />
                                  {{ translateOverviewKey('table.actions.updateProfile', 'Update profile') }}
                                </button>
                                <button type="button" hlmDropdownMenuItem (click)="promptPasswordReset(user)">
                                  <ng-icon name="lucideKeyRound" class="mr-2 size-4" />
                                  {{ translateOverviewKey('table.actions.resetPassword', 'Reset password') }}
                                </button>
                                <button type="button" hlmDropdownMenuItem (click)="toggleUserActive(user)">
                                  <ng-icon [name]="user.active ? 'lucidePowerOff' : 'lucidePower'" class="mr-2 size-4" />
                                  {{
                                    user.active
                                      ? translateOverviewKey('table.actions.deactivate', 'Deactivate')
                                      : translateOverviewKey('table.actions.activate', 'Activate')
                                  }}
                                </button>
                              </hlm-dropdown-menu-group>
                              <hlm-dropdown-menu-separator />
                              <hlm-dropdown-menu-group>
                                <button
                                  type="button"
                                  hlmDropdownMenuItem
                                  class="text-destructive focus:text-destructive"
                                  (click)="deleteUser(user)"
                                >
                                  <ng-icon name="lucideTrash2" class="mr-2 size-4" />
                                  {{ translateOverviewKey('table.actions.delete', 'Delete') }}
                                </button>
                              </hlm-dropdown-menu-group>
                            </hlm-dropdown-menu>
                          </ng-template>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr hlmTr>
                      <td hlmTd class="text-muted-foreground py-8 text-center" colspan="7">No users returned by the API.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="flex items-center justify-between border-t px-6 py-4">
              <p class="text-muted-foreground text-sm">{{ users().length }} of {{ totalElements() }} users</p>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  hlmBtn
                  [disabled]="!canGoToPreviousPage()"
                  (click)="goToFirstPage()"
                >
                  <ng-icon name="lucideChevronFirst" />
                </button>
                <button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  hlmBtn
                  [disabled]="!canGoToPreviousPage()"
                  (click)="goToPreviousPage()"
                >
                  <ng-icon name="lucideChevronLeft" />
                </button>
                <span class="text-muted-foreground mx-1 min-w-20 text-center text-sm">
                  Page {{ currentPage() }} of {{ totalPages() }}
                </span>
                <button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  hlmBtn
                  [disabled]="!canGoToNextPage()"
                  (click)="goToNextPage()"
                >
                  <ng-icon name="lucideChevronRight" />
                </button>
                <button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  hlmBtn
                  [disabled]="!canGoToNextPage()"
                  (click)="goToLastPage()"
                >
                  <ng-icon name="lucideChevronLast" />
                </button>
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class UsersPage {
  protected readonly USER_ROLES = USER_ROLES;
  protected readonly KYC_STATUSES = KYC_STATUSES;

  private readonly _apiUsersService = inject(ApiUsersService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _dialog = inject(HlmDialogService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _router = inject(Router);

  protected readonly filterName = signal('');
  protected readonly filterPhone = signal('');
  protected readonly filterRole = signal('');
  protected readonly filterKycStatus = signal('');
  protected readonly filterActive = signal<boolean | undefined>(undefined);
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = 20;

  protected readonly usersResource = rxResource({
    params: () => {
      const params: UsersFilterParams = {
        page: this.pageIndex(),
        size: this.pageSize,
      };
      if (this.filterName()) params.fullName = this.filterName();
      if (this.filterPhone()) params.phone = this.filterPhone();
      if (this.filterRole()) params.role = this.filterRole();
      if (this.filterKycStatus()) params.kycStatus = this.filterKycStatus();
      if (this.filterActive() !== undefined) params.isActive = this.filterActive();
      return params;
    },
    stream: ({ params }) => this._apiUsersService.getUsers(params as UsersFilterParams),
  });

  protected readonly users = computed(() => this.usersResource.value()?.content ?? []);
  protected readonly totalElements = computed(() => this.usersResource.value()?.totalElements ?? 0);
  protected readonly currentPage = computed(() => this.pageIndex() + 1);
  protected readonly totalPages = computed(() => this.usersResource.value()?.totalPages ?? 1);
  protected readonly canGoToPreviousPage = computed(() => this.pageIndex() > 0);
  protected readonly canGoToNextPage = computed(() => this.pageIndex() + 1 < this.totalPages());
  protected readonly hasActiveFilters = computed(
    () =>
      !!(
        this.filterName() ||
        this.filterPhone() ||
        this.filterRole() ||
        this.filterKycStatus() ||
        this.filterActive() !== undefined
      )
  );

  protected translateOverviewKey(key: string, fallback: string): string {
    const translated = this._transloco.translate(`users.overviewPage.${key}`);
    return translated === `users.overviewPage.${key}` ? fallback : translated;
  }

  protected onFilterChange(field: string, value: string): void {
    if (field === 'name') this.filterName.set(value);
    if (field === 'phone') this.filterPhone.set(value);
    if (field === 'role') this.filterRole.set(value);
    if (field === 'kycStatus') this.filterKycStatus.set(value);
    this.pageIndex.set(0);
  }

  protected openUser(userId: string): void {
    void this._router.navigate(['/users', userId]);
  }

  protected onActiveToggle(): void {
    const current = this.filterActive();
    if (current === undefined) this.filterActive.set(true);
    else if (current === true) this.filterActive.set(false);
    else this.filterActive.set(undefined);
    this.pageIndex.set(0);
  }

  protected clearFilters(): void {
    this.filterName.set('');
    this.filterPhone.set('');
    this.filterRole.set('');
    this.filterKycStatus.set('');
    this.filterActive.set(undefined);
    this.pageIndex.set(0);
  }

  protected goToFirstPage(): void {
    this.pageIndex.set(0);
  }

  protected goToPreviousPage(): void {
    if (!this.canGoToPreviousPage()) return;
    this.pageIndex.update((p) => p - 1);
  }

  protected goToNextPage(): void {
    if (!this.canGoToNextPage()) return;
    this.pageIndex.update((p) => p + 1);
  }

  protected goToLastPage(): void {
    this.pageIndex.set(Math.max(0, this.totalPages() - 1));
  }

  protected toggleUserActive(user: ApiUser): void {
    const newActive = !user.active;
    this._apiUsersService
      .toggleUserActive(user.id, newActive)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success(
            this._transloco.translate(
              newActive
                ? 'users.overviewPage.table.actions.activateSuccess'
                : 'users.overviewPage.table.actions.deactivateSuccess'
            )
          );
          this.usersResource.reload();
        },
        error: () => {
          toast.error(
            this._transloco.translate(
              newActive
                ? 'users.overviewPage.table.actions.activateFailed'
                : 'users.overviewPage.table.actions.deactivateFailed'
            )
          );
        },
      });
  }

  protected deleteUser(user: ApiUser): void {
    const confirmed = window.confirm(
      this._transloco.translate('users.overviewPage.table.actions.deleteConfirm', { name: user.fullName })
    );
    if (!confirmed) return;
    this._apiUsersService
      .deleteUser(user.id)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success(this._transloco.translate('users.overviewPage.table.actions.deleteSuccess'));
          this.usersResource.reload();
        },
        error: () => {
          toast.error(this._transloco.translate('users.overviewPage.table.actions.deleteFailed'));
        },
      });
  }

  protected promptPasswordReset(user: ApiUser): void {
    this._dialog.open(AdminPasswordForm, {
      context: {
        userId: user.id,
        fullName: user.fullName,
      },
      contentClass: 'sm:min-w-md',
    });
  }

  protected promptProfileUpdate(user: ApiUser): void {
    const dialogRef = this._dialog.open(AdminProfileForm, {
      context: {
        userId: user.id,
        fullName: user.fullName,
        email: user.email ?? '',
        avatarUrl: user.avatarUrl ?? '',
      },
      contentClass: 'sm:min-w-lg',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.usersResource.reload();
      }
    });
  }
}
