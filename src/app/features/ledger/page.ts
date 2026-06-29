import { DatePipe } from '@angular/common';
import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { WalletsService } from '@core/services/wallets.service';
import { TranslocoModule } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideBadgeIndianRupee, lucideBookOpen, lucideBuilding2, lucideLandmark } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { OperatorBalanceSummary, PlatformLedgerEntry, PlatformRevenueSummary } from '@shared/models/wallet';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { EMPTY } from 'rxjs';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

@Component({
  selector: 'yugo-ledger-page',
  imports: [DatePipe, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBadgeIndianRupee, lucideBookOpen, lucideBuilding2, lucideLandmark })],
  template: `
    <div *transloco="let t; prefix: 'ledger.page'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t(isAdmin() ? 'adminDescription' : 'ownerDescription') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ isAdmin() ? t('scope.platform') : t('scope.operator') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      @if (isAdmin()) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
          <adm-metric-card [title]="t('platform.metrics.revenue.title')" [value]="formatSummaryAmount(platformSummaryResource.value(), 'totalRevenue')" [description]="t('platform.metrics.revenue.description')" icon="lucideLandmark" [tooltip]="t('platform.metrics.revenue.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 3, 4]" chartColor="hsl(var(--primary))" />
          <adm-metric-card [title]="t('platform.metrics.entries.title')" [value]="platformTransactions().length.toString()" [description]="t('platform.metrics.entries.description')" icon="lucideBookOpen" [tooltip]="t('platform.metrics.entries.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 2, 2, 2, 3]" chartColor="hsl(var(--primary))" />
          <adm-metric-card [title]="t('platform.metrics.currency.title')" [value]="summaryCurrency(platformSummaryResource.value())" [description]="t('platform.metrics.currency.description')" icon="lucideBadgeIndianRupee" [tooltip]="t('platform.metrics.currency.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 1, 1, 1, 1]" chartColor="hsl(var(--primary))" />
        </div>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('platform.table.title') }}</h2>
            <p hlmCardDescription>{{ t('platform.table.description') }}</p>
          </div>
          <div hlmCardContent>
            <adm-data-table [columns]="ledgerColumns" [data]="platformTransactions()" [isLoading]="platformTransactionsResource.isLoading()" [paginationState]="{ pageIndex: 0, pageSize: 10 }" [pageSizeOptions]="[10, 25, 50]" [enableColumnResizing]="true">
              <ng-template #entryAmountCell let-context>
                <span class="font-medium">{{ formatCurrency(context.getValue()) }}</span>
              </ng-template>
              <ng-template #entryCreatedAtCell let-context>
                {{ context.getValue() | date: 'medium' }}
              </ng-template>
            </adm-data-table>
          </div>
        </section>
      } @else if (canViewOperatorLedger()) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
          <adm-metric-card [title]="t('operator.metrics.balance.title')" [value]="formatSummaryAmount(operatorBalanceResource.value(), 'balance')" [description]="t('operator.metrics.balance.description')" icon="lucideBuilding2" [tooltip]="t('operator.metrics.balance.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 3, 4]" chartColor="hsl(var(--primary))" />
          <adm-metric-card [title]="t('operator.metrics.entries.title')" [value]="operatorTransactions().length.toString()" [description]="t('operator.metrics.entries.description')" icon="lucideBookOpen" [tooltip]="t('operator.metrics.entries.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 2, 2, 3, 3]" chartColor="hsl(var(--primary))" />
          <adm-metric-card [title]="t('operator.metrics.currency.title')" [value]="summaryCurrency(operatorBalanceResource.value())" [description]="t('operator.metrics.currency.description')" icon="lucideBadgeIndianRupee" [tooltip]="t('operator.metrics.currency.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 1, 1, 1, 1]" chartColor="hsl(var(--primary))" />
        </div>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('operator.table.title') }}</h2>
            <p hlmCardDescription>{{ t('operator.table.description') }}</p>
          </div>
          <div hlmCardContent>
            <adm-data-table [columns]="ledgerColumns" [data]="operatorTransactions()" [isLoading]="operatorTransactionsResource.isLoading()" [paginationState]="{ pageIndex: 0, pageSize: 10 }" [pageSizeOptions]="[10, 25, 50]" [enableColumnResizing]="true">
              <ng-template #entryAmountCell let-context>
                <span class="font-medium">{{ formatCurrency(context.getValue()) }}</span>
              </ng-template>
              <ng-template #entryCreatedAtCell let-context>
                {{ context.getValue() | date: 'medium' }}
              </ng-template>
            </adm-data-table>
          </div>
        </section>
      } @else {
        <section hlmCard>
          <div hlmCardContent class="py-10 text-center text-muted-foreground">
            {{ t('unauthorized') }}
          </div>
        </section>
      }
    </div>
  `,
})
export default class LedgerPage {
  private readonly _authService = inject(AuthService);
  private readonly _walletsService = inject(WalletsService);

  protected readonly isAdmin = this._authService.isAdmin;
  protected readonly currentUser = this._authService.currentUser;
  protected readonly canViewOperatorLedger = computed(() => this.currentUser()?.role === 'ORG_OWNER' && !!this.currentUser()?.orgId);

  protected readonly platformSummaryResource = rxResource({
    stream: () => (this.isAdmin() ? this._walletsService.getPlatformSummary() : EMPTY),
  });

  protected readonly platformTransactionsResource = rxResource({
    stream: () => (this.isAdmin() ? this._walletsService.getPlatformTransactions() : EMPTY),
  });

  protected readonly operatorBalanceResource = rxResource({
    params: () => this.currentUser(),
    stream: ({ params: user }) =>
      user?.role === 'ORG_OWNER' && user.orgId ? this._walletsService.getOperatorBalance({ orgId: user.orgId }) : EMPTY,
  });

  protected readonly operatorTransactionsResource = rxResource({
    params: () => this.currentUser(),
    stream: ({ params: user }) =>
      user?.role === 'ORG_OWNER' && user.orgId ? this._walletsService.getOperatorTransactions({ orgId: user.orgId }) : EMPTY,
  });

  protected readonly entryAmountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, number>>>('entryAmountCell');
  protected readonly entryCreatedAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, string>>>('entryCreatedAtCell');

  protected readonly platformTransactions = computed(() => this.platformTransactionsResource.value() ?? []);
  protected readonly operatorTransactions = computed(() => this.operatorTransactionsResource.value() ?? []);

  protected readonly ledgerColumns: ColumnDef<DataTableFeatures, PlatformLedgerEntry>[] = [
    { id: 'txRef', accessorKey: 'txRef', header: 'Tx Ref' },
    { id: 'accountType', accessorKey: 'accountType', header: 'Account Type' },
    { id: 'accountId', accessorKey: 'accountId', header: 'Account ID' },
    { id: 'entryType', accessorKey: 'entryType', header: 'Entry Type' },
    { id: 'eventType', accessorKey: 'eventType', header: 'Event Type' },
    { id: 'amount', accessorKey: 'amount', header: 'Amount', cell: () => this.entryAmountCell() },
    { id: 'createdAt', accessorKey: 'createdAt', header: 'Created', cell: () => this.entryCreatedAtCell() },
  ];

  protected formatCurrency(amount: number, currency = 'NPR'): string {
    return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }

  protected formatSummaryAmount(summary: OperatorBalanceSummary | PlatformRevenueSummary | undefined, key: string): string {
    const amount = Number(summary?.[key] ?? 0);
    return this.formatCurrency(Number.isFinite(amount) ? amount : 0, this.summaryCurrency(summary));
  }

  protected summaryCurrency(summary: OperatorBalanceSummary | PlatformRevenueSummary | undefined): string {
    return String(summary?.currency ?? 'NPR');
  }
}
