import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { WalletsService } from '@core/services/wallets.service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideCircleDollarSign, lucideScale, lucideWallet, lucideWalletCards } from '@ng-icons/lucide';
import { DataTable, DataTableStateChangeEvent } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { PageResponse } from '@shared/models/route-stop';
import { LedgerEntry, Wallet } from '@shared/models/wallet';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef, PaginationState, SortingState } from '@tanstack/angular-table';
import { catchError, map, of, timeout } from 'rxjs';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

@Component({
  selector: 'yugo-wallet-page',
  imports: [
    DatePipe,
    RouterLink,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    OverviewMetricCard,
    DataTable,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideBookOpen, lucideCircleDollarSign, lucideScale, lucideWallet, lucideWalletCards })],
  template: `
    <div *transloco="let t; prefix: 'wallet.page'" class="@container/main flex flex-1 flex-col gap-6">
      <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
        <div class="space-y-2">
          <div>
            <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span hlmBadge variant="outline">{{ totalWallets() }} {{ t('countLabel') }}</span>
          <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card
          [title]="t('metrics.wallets.title')"
          [value]="totalWallets().toString()"
          [description]="t('metrics.wallets.description')"
          icon="lucideWalletCards"
          [tooltip]="t('metrics.wallets.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 2, 2, 3, 3]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.totalBalance.title')"
          [value]="formatCurrency(totalBalance())"
          [description]="t('metrics.totalBalance.description')"
          icon="lucideCircleDollarSign"
          [tooltip]="t('metrics.totalBalance.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 2, 2, 3, 4, 5]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.currencies.title')"
          [value]="currencyCount().toString()"
          [description]="t('metrics.currencies.description')"
          icon="lucideScale"
          [tooltip]="t('metrics.currencies.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 1, 1, 1, 1]"
          chartColor="hsl(var(--primary))"
        />
        @if (canViewWalletLedger()) {
          <adm-metric-card
            [title]="t('metrics.ledgerEntries.title')"
            [value]="ledgerEntries().length.toString()"
            [description]="t('metrics.ledgerEntries.description')"
            icon="lucideBookOpen"
            [tooltip]="t('metrics.ledgerEntries.tooltip')"
            trendValue="+0%"
            [trendUp]="true"
            [chartData]="[2, 2, 3, 3, 4, 4]"
            chartColor="hsl(var(--primary))"
          />
        }
      </div>

      <div class="flex items-center gap-2">
        <button
          hlmBtn
          [variant]="activeTab() === 'wallets' ? 'default' : 'outline'"
          size="sm"
          (click)="activeTab.set('wallets')"
        >
          {{ t('tabs.wallets') }}
        </button>
        @if (canViewWalletLedger()) {
          <button
            hlmBtn
            [variant]="activeTab() === 'ledger' ? 'default' : 'outline'"
            size="sm"
            (click)="activeTab.set('ledger')"
          >
            {{ t('tabs.ledger') }}
          </button>
        }
      </div>

      @if (activeTab() === 'wallets') {
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('walletTable.title') }}</h2>
            <p hlmCardDescription>{{ t('walletTable.description') }}</p>
          </div>
          <div hlmCardContent>
            <adm-data-table
              mode="server"
              [columns]="walletColumns"
              [data]="wallets()"
              [totalElements]="totalWallets()"
              [isLoading]="walletsResource.isLoading() && !wallets().length"
              [paginationState]="walletPagination()"
              [sortingState]="walletSorting()"
              [pageSizeOptions]="[10, 20, 50]"
              [enableColumnResizing]="true"
              (stateChange)="handleWalletStateChange($event)"
            >
              <ng-template #balanceCell let-context>
                <span class="font-medium">{{ formatCurrency(context.getValue(), context.row.original.currency) }}</span>
              </ng-template>
              <ng-template #nameCell let-context>
                <div class="flex flex-col gap-1">
                  <span class="font-medium">{{ context.row.original.userFullName || t('walletTable.emptyName') }}</span>
                  <span class="text-muted-foreground text-xs">{{ context.row.original.userId }}</span>
                </div>
              </ng-template>
              <ng-template #actionsCell let-context>
                <a [routerLink]="['/wallets', context.row.original.userId]" hlmBtn size="sm" variant="outline">{{
                  t('walletTable.viewBtn')
                }}</a>
              </ng-template>
            </adm-data-table>
          </div>
        </section>
      }

      @if (activeTab() === 'ledger') {
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('ledgerTable.title') }}</h2>
            <p hlmCardDescription>{{ t('ledgerTable.description') }}</p>
          </div>
          <div hlmCardContent>
            <adm-data-table
              mode="server"
              [columns]="ledgerColumns"
              [data]="ledgerEntries()"
              [totalElements]="totalLedgerEntries()"
              [isLoading]="ledgerResource.isLoading() && !ledgerEntries().length"
              [paginationState]="ledgerPagination()"
              [pageSizeOptions]="[10, 20, 50]"
              [enableColumnResizing]="true"
              (stateChange)="handleLedgerStateChange($event)"
            >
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
      }
    </div>
  `,
})
export default class WalletPage {
  private readonly _walletsService = inject(WalletsService);
  private readonly _authService = inject(AuthService);

  private readonly _emptyWalletPage: PageResponse<Wallet> = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: 20,
    first: true,
    last: true,
  };
  private readonly _emptyLedgerPage: PageResponse<LedgerEntry> = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: 20,
    first: true,
    last: true,
  };

  protected readonly activeTab = signal<'wallets' | 'ledger'>('wallets');
  protected readonly walletPagination = signal<PaginationState>({ pageIndex: 0, pageSize: 20 });
  protected readonly walletSorting = signal<SortingState>([]);
  protected readonly ledgerPagination = signal<PaginationState>({ pageIndex: 0, pageSize: 20 });

  protected readonly canViewWalletLedger = this._authService.isAdmin;
  protected readonly currentUser = this._authService.currentUser;

  protected readonly walletsResource = rxResource({
    params: () =>
      this.activeTab() === 'wallets'
        ? {
            pagination: this.walletPagination(),
            sorting: this.walletSorting(),
            userId: this.currentUser()?.id,
            isAdmin: this._authService.isAdmin(),
          }
        : undefined,
    stream: ({ params }) => {
      if (!params) {
        return of(this._emptyWalletPage);
      }

      if (!params.isAdmin) {
        return params.userId
          ? this._walletsService.getWalletByUserId(params.userId).pipe(
              timeout(12000),
              catchError(() => of(null)),
              map((wallet: Wallet | null) => this.walletToPage(wallet))
            )
          : of(this._emptyWalletPage);
      }

      return this._walletsService
        .getWallets({
          page: params.pagination.pageIndex,
          size: params.pagination.pageSize,
          sort: this.serializeSort(params.sorting),
        })
        .pipe(
          timeout(12000),
          catchError(() => of(this._emptyWalletPage))
        );
    },
  });

  protected readonly ledgerResource = rxResource({
    params: () =>
      this.activeTab() === 'ledger' && this.canViewWalletLedger() ? { pagination: this.ledgerPagination() } : undefined,
    stream: ({ params }) => {
      if (!params) {
        return of(this._emptyLedgerPage);
      }

      return this._walletsService
        .getLedgerEntries({
          page: params.pagination.pageIndex,
          size: params.pagination.pageSize,
        })
        .pipe(
          timeout(8000),
          catchError(() => of(this._emptyLedgerPage))
        );
    },
  });

  protected readonly balanceCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, number>>>('balanceCell');
  protected readonly nameCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, string | null | undefined>>>('nameCell');
  protected readonly actionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Wallet, unknown>>>('actionsCell');
  protected readonly ledgerAmountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, number>>>('ledgerAmountCell');
  protected readonly balanceSnapshotCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, number>>>('balanceSnapshotCell');
  protected readonly ledgerCreatedAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, LedgerEntry, string>>>('ledgerCreatedAtCell');

  protected readonly wallets = computed(
    () => (this.walletsResource.value() as PageResponse<Wallet> | undefined)?.content ?? []
  );
  protected readonly ledgerEntries = computed(() => this.ledgerResource.value()?.content ?? []);
  protected readonly totalLedgerEntries = computed(() => this.ledgerResource.value()?.totalElements ?? 0);
  protected readonly totalWallets = computed(
    () => (this.walletsResource.value() as PageResponse<Wallet> | undefined)?.totalElements ?? 0
  );

  protected readonly totalBalance = computed(() => this.wallets().reduce((sum, wallet) => sum + wallet.balance, 0));
  protected readonly currencyCount = computed(() => new Set(this.wallets().map((wallet) => wallet.currency)).size);

  protected readonly walletColumns: ColumnDef<DataTableFeatures, Wallet>[] = [
    {
      id: 'userFullName',
      accessorKey: 'userFullName',
      header: translateSignal('page.walletTable.columns.userFullName'),
      cell: () => this.nameCell(),
    },
    {
      id: 'balance',
      accessorKey: 'balance',
      header: translateSignal('page.walletTable.columns.balance'),
      cell: () => this.balanceCell(),
    },
    { id: 'currency', accessorKey: 'currency', header: translateSignal('page.walletTable.columns.currency') },
    { id: 'id', accessorKey: 'id', header: translateSignal('page.walletTable.columns.walletId') },
    { id: 'actions', enableHiding: false, enableResizing: false, size: 80, cell: () => this.actionsCell() },
  ];

  protected readonly ledgerColumns: ColumnDef<DataTableFeatures, LedgerEntry>[] = [
    { id: 'walletId', accessorKey: 'walletId', header: translateSignal('page.ledgerTable.columns.walletId') },
    { id: 'transactionId', accessorKey: 'transactionId', header: translateSignal('page.ledgerTable.columns.transactionId') },
    { id: 'entryType', accessorKey: 'entryType', header: translateSignal('page.ledgerTable.columns.entryType') },
    {
      id: 'amount',
      accessorKey: 'amount',
      header: translateSignal('page.ledgerTable.columns.amount'),
      cell: () => this.ledgerAmountCell(),
    },
    {
      id: 'balanceSnapshot',
      accessorKey: 'balanceSnapshot',
      header: translateSignal('page.ledgerTable.columns.balanceSnapshot'),
      cell: () => this.balanceSnapshotCell(),
    },
    {
      id: 'createdAt',
      accessorKey: 'createdAt',
      header: translateSignal('page.ledgerTable.columns.createdAt'),
      cell: () => this.ledgerCreatedAtCell(),
    },
  ];

  protected formatCurrency(amount: number, currency = 'NPR'): string {
    return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }

  protected handleWalletStateChange(event: DataTableStateChangeEvent): void {
    this.walletPagination.set(event.pagination);
    this.walletSorting.set(event.sorting);
  }
  protected handleLedgerStateChange(event: DataTableStateChangeEvent): void {
    if (!this.canViewWalletLedger()) return;
    this.ledgerPagination.set(event.pagination);
  }

  private serializeSort(sorting: SortingState): string {
    const sort = sorting[0];
    return sort ? `${sort.id},${sort.desc ? 'desc' : 'asc'}` : 'createdAt,desc';
  }

  private walletToPage(wallet: Wallet | null): PageResponse<Wallet> {
    if (!wallet) {
      return this._emptyWalletPage;
    }

    return {
      content: [wallet],
      totalElements: 1,
      totalPages: 1,
      number: 0,
      size: 1,
      first: true,
      last: true,
    };
  }
}
