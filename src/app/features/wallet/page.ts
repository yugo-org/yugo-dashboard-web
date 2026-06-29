import { DatePipe } from '@angular/common';
import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { WalletsService } from '@core/services/wallets.service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideCircleDollarSign, lucideScale, lucideWallet, lucideWalletCards } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { LedgerEntry, Wallet } from '@shared/models/wallet';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

@Component({
  selector: 'yugo-wallet-page',
  imports: [DatePipe, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBookOpen, lucideCircleDollarSign, lucideScale, lucideWallet, lucideWalletCards })],
  template: `
    <div *transloco="let t; prefix: 'wallet.page'" class="@container/main flex flex-1 flex-col gap-6">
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
            <span hlmBadge variant="outline">{{ wallets().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card [title]="t('metrics.wallets.title')" [value]="wallets().length.toString()" [description]="t('metrics.wallets.description')" icon="lucideWalletCards" [tooltip]="t('metrics.wallets.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 2, 2, 3, 3]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.totalBalance.title')" [value]="formatCurrency(totalBalance())" [description]="t('metrics.totalBalance.description')" icon="lucideCircleDollarSign" [tooltip]="t('metrics.totalBalance.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.currencies.title')" [value]="currencyCount().toString()" [description]="t('metrics.currencies.description')" icon="lucideScale" [tooltip]="t('metrics.currencies.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[1, 1, 1, 1, 1, 1]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.ledgerEntries.title')" [value]="ledgerEntries().length.toString()" [description]="t('metrics.ledgerEntries.description')" icon="lucideBookOpen" [tooltip]="t('metrics.ledgerEntries.tooltip')" trendValue="+0%" [trendUp]="true" [chartData]="[2, 2, 3, 3, 4, 4]" chartColor="hsl(var(--primary))" />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('walletTable.title') }}</h2>
          <p hlmCardDescription>{{ t('walletTable.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="walletColumns" [data]="wallets()" [isLoading]="walletsResource.isLoading()" [paginationState]="{ pageIndex: 0, pageSize: 10 }" [pageSizeOptions]="[10, 25, 50]" [enableColumnResizing]="true">
            <ng-template #balanceCell let-context>
              <span class="font-medium">{{ formatCurrency(context.getValue(), context.row.original.currency) }}</span>
            </ng-template>
            <ng-template #updatedAtCell let-context>
              {{ context.getValue() | date: 'medium' }}
            </ng-template>
            <ng-template #actionsCell let-context>
              <a [routerLink]="['/wallets', context.row.original.userId]" hlmBtn size="sm" variant="outline">{{ t('walletTable.viewBtn') }}</a>
            </ng-template>
          </adm-data-table>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('ledgerTable.title') }}</h2>
          <p hlmCardDescription>{{ t('ledgerTable.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="ledgerColumns" [data]="ledgerEntries()" [isLoading]="ledgerResource.isLoading()" [paginationState]="{ pageIndex: 0, pageSize: 10 }" [pageSizeOptions]="[10, 25, 50]" [enableColumnResizing]="true">
            <ng-template #ledgerAmountCell let-context>
              <span class="font-medium">{{ formatCurrency(context.getValue()) }}</span>
            </ng-template>
            <ng-template #balanceSnapshotCell let-context>
              {{ formatCurrency(context.getValue()) }}
            </ng-template>
            <ng-template #ledgerCreatedAtCell let-context>
              {{ context.getValue() | date: 'medium' }}
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class WalletPage {
  private readonly _walletsService = inject(WalletsService);

  protected readonly walletsResource = rxResource({
    stream: () => this._walletsService.getWallets(),
  });

  protected readonly ledgerResource = rxResource({
    stream: () => this._walletsService.getLedgerEntries(),
  });

  protected readonly balanceCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, number>>>('balanceCell');
  protected readonly updatedAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, string>>>('updatedAtCell');
  protected readonly actionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, unknown>>>('actionsCell');
  protected readonly ledgerAmountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, number>>>('ledgerAmountCell');
  protected readonly balanceSnapshotCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, number>>>('balanceSnapshotCell');
  protected readonly ledgerCreatedAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, string>>>('ledgerCreatedAtCell');

  protected readonly wallets = computed(() => this.walletsResource.value() ?? []);
  protected readonly ledgerEntries = computed(() => this.ledgerResource.value() ?? []);
  protected readonly totalBalance = computed(() => this.wallets().reduce((sum, wallet) => sum + wallet.balance, 0));
  protected readonly currencyCount = computed(() => new Set(this.wallets().map((wallet) => wallet.currency)).size);

  protected readonly walletColumns: ColumnDef<DataTableFeatures, Wallet>[] = [
    { id: 'userId', accessorKey: 'userId', header: translateSignal('page.walletTable.columns.userId') },
    { id: 'balance', accessorKey: 'balance', header: translateSignal('page.walletTable.columns.balance'), cell: () => this.balanceCell() },
    { id: 'currency', accessorKey: 'currency', header: translateSignal('page.walletTable.columns.currency') },
    { id: 'version', accessorKey: 'version', header: translateSignal('page.walletTable.columns.version') },
    { id: 'updatedAt', accessorKey: 'updatedAt', header: translateSignal('page.walletTable.columns.updatedAt'), cell: () => this.updatedAtCell() },
    { id: 'actions', enableHiding: false, enableResizing: false, size: 80, cell: () => this.actionsCell() },
  ];

  protected readonly ledgerColumns: ColumnDef<DataTableFeatures, LedgerEntry>[] = [
    { id: 'walletId', accessorKey: 'walletId', header: translateSignal('page.ledgerTable.columns.walletId') },
    { id: 'transactionId', accessorKey: 'transactionId', header: translateSignal('page.ledgerTable.columns.transactionId') },
    { id: 'entryType', accessorKey: 'entryType', header: translateSignal('page.ledgerTable.columns.entryType') },
    { id: 'amount', accessorKey: 'amount', header: translateSignal('page.ledgerTable.columns.amount'), cell: () => this.ledgerAmountCell() },
    { id: 'balanceSnapshot', accessorKey: 'balanceSnapshot', header: translateSignal('page.ledgerTable.columns.balanceSnapshot'), cell: () => this.balanceSnapshotCell() },
    { id: 'createdAt', accessorKey: 'createdAt', header: translateSignal('page.ledgerTable.columns.createdAt'), cell: () => this.ledgerCreatedAtCell() },
  ];

  protected formatCurrency(amount: number, currency = 'NPR'): string {
    return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }
}
