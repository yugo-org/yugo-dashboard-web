import { Component, TemplateRef, computed, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_USERS } from '@core/mock/yugo-ops-data';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeIndianRupee, lucideIdCard, lucideUserRound, lucideUsers } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface UserRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'PASSENGER' | 'CONDUCTOR';
  userType: 'REGULAR' | 'STUDENT' | 'ELDERLY';
  wallet: string;
}

@Component({
  selector: 'yugo-users-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBadgeIndianRupee, lucideIdCard, lucideUserRound, lucideUsers })],
  template: `
    <div *transloco="let t; prefix: 'users.overviewPage'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card [title]="t('metrics.totalUsers.title')" value="{{ rows().length }}" [description]="t('metrics.totalUsers.description')" icon="lucideUsers" [tooltip]="t('metrics.totalUsers.tooltip')" trendValue="+10%" [trendUp]="true" [chartData]="[1, 2, 3, 4, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.passengers.title')" value="{{ passengerCount() }}" [description]="t('metrics.passengers.description')" icon="lucideUserRound" [tooltip]="t('metrics.passengers.tooltip')" trendValue="+8%" [trendUp]="true" [chartData]="[1, 1, 2, 3, 4, 4]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.conductors.title')" value="{{ conductorCount() }}" [description]="t('metrics.conductors.description')" icon="lucideIdCard" [tooltip]="t('metrics.conductors.tooltip')" trendValue="+3%" [trendUp]="true" [chartData]="[1, 1, 1, 1, 2, 2]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.walletBalance.title')" value="NPR {{ totalWallet() }}" [description]="t('metrics.walletBalance.description')" icon="lucideBadgeIndianRupee" [tooltip]="t('metrics.walletBalance.tooltip')" trendValue="+12%" [trendUp]="true" [chartData]="[1000, 1400, 2100, 3200, 5100, 7900]" chartColor="hsl(var(--primary))" />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #nameCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.name }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.email }}</span>
              </div>
            </ng-template>
            <ng-template #roleCell let-context>
              <span hlmBadge variant="outline" [class.text-green-700]="context.getValue() === 'PASSENGER'" [class.text-primary]="context.getValue() === 'CONDUCTOR'">
                {{ context.getValue() }}
              </span>
            </ng-template>
            <ng-template #walletCell let-context>
              <span class="font-medium">{{ context.getValue() }}</span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class YugoUsersPage {
  protected readonly nameCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, UserRow, string>>>('nameCell');
  protected readonly roleCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, UserRow, UserRow['role']>>>('roleCell');
  protected readonly walletCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, UserRow, string>>>('walletCell');

  protected readonly rows = computed<UserRow[]>(() =>
    YUGO_USERS.map((user) => ({
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      userType: user.userType,
      wallet: `NPR ${new Intl.NumberFormat('en-US').format(user.walletBalance)}`,
    })),
  );

  protected readonly columns: ColumnDef<DataTableFeatures, UserRow>[] = [
    { id: 'name', accessorKey: 'name', header: translateSignal('users.overviewPage.table.columns.name'), cell: () => this.nameCell() },
    { id: 'role', accessorKey: 'role', header: translateSignal('users.overviewPage.table.columns.role'), cell: () => this.roleCell() },
    { id: 'userType', accessorKey: 'userType', header: translateSignal('users.overviewPage.table.columns.userType') },
    { id: 'phone', accessorKey: 'phone', header: translateSignal('users.overviewPage.table.columns.phone') },
    { id: 'wallet', accessorKey: 'wallet', header: translateSignal('users.overviewPage.table.columns.wallet'), cell: () => this.walletCell() },
  ];

  protected readonly passengerCount = computed(() => YUGO_USERS.filter((user) => user.role === 'PASSENGER').length);
  protected readonly conductorCount = computed(() => YUGO_USERS.filter((user) => user.role === 'CONDUCTOR').length);
  protected readonly totalWallet = computed(() =>
    new Intl.NumberFormat('en-US').format(YUGO_USERS.reduce((sum, user) => sum + user.walletBalance, 0)),
  );
}
