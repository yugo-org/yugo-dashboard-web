import { DatePipe } from '@angular/common';
import { Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { WalletsService } from '@core/services/wallets.service';
import { translateSignal, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowUpCircle,
  lucideBadgeDollarSign,
  lucideClock3,
  lucideWallet,
} from '@ng-icons/lucide';
import { WalletTransaction, WalletTransactionStatus, WalletTransactionType } from '@shared/models/wallet';
import { PageResponse } from '@shared/models/route-stop';
import { DataTable, DataTableStateChangeEvent } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef, PaginationState } from '@tanstack/angular-table';
import { catchError, of, timeout } from 'rxjs';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

@Component({
  selector: 'yugo-transactions-page',
  imports: [DatePipe, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [
    provideIcons({
      lucideArrowUpCircle,
      lucideBadgeDollarSign,
      lucideClock3,
      lucideWallet,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'transactions.page'" class="@container/main flex flex-1 flex-col gap-6">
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
            <span hlmBadge variant="outline">{{ totalElements() }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card
          [title]="t('metrics.transactions.title')"
          [value]="totalElements().toString()"
          [description]="t('metrics.transactions.description')"
          icon="lucideWallet"
          [tooltip]="t('metrics.transactions.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 2, 2, 3, 3]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.totalVolume.title')"
          [value]="formatCurrency(totalVolume())"
          [description]="t('metrics.totalVolume.description')"
          icon="lucideBadgeDollarSign"
          [tooltip]="t('metrics.totalVolume.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[2, 3, 4, 4, 5, 6]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.topUps.title')"
          [value]="topUps().toString()"
          [description]="t('metrics.topUps.description')"
          icon="lucideArrowUpCircle"
          [tooltip]="t('metrics.topUps.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 1, 2, 2, 3]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.pending.title')"
          [value]="pendingCount().toString()"
          [description]="t('metrics.pending.description')"
          icon="lucideClock3"
          [tooltip]="t('metrics.pending.tooltip')"
          trendValue="+0%"
          [trendUp]="false"
          [chartData]="[3, 3, 2, 2, 1, 1]"
          chartColor="hsl(var(--destructive))"
        />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table
            mode="server"
            [columns]="columns"
            [data]="rows()"
            [totalElements]="totalElements()"
            [isLoading]="transactionsResource.isLoading() && !rows().length"
            [paginationState]="paginationState()"
            [pageSizeOptions]="[10, 25, 50]"
            [enableColumnResizing]="true"
            (stateChange)="onStateChange($event)"
          >
          <ng-template #idCell let-context>
  <a [routerLink]="[context.getValue()]" class="text-primary font-medium hover:underline">
    {{ context.getValue() }}
  </a>
</ng-template>
            <ng-template #typeCell let-context>
              <span hlmBadge variant="outline">{{ translateType(context.getValue()) }}</span>
            </ng-template>

            <ng-template #statusCell let-context>
              <span
                hlmBadge
                variant="outline"
                [class.text-emerald-700]="context.getValue() === 'COMPLETED'"
                [class.text-amber-700]="context.getValue() === 'PENDING'"
                [class.text-destructive]="context.getValue() === 'FAILED'"
              >
                {{ translateStatus(context.getValue()) }}
              </span>
            </ng-template>

            <ng-template #amountCell let-context>
              <span class="font-medium">{{ formatCurrency(context.getValue()) }}</span>
            </ng-template>

            <ng-template #referenceCell let-context>
              <span class="text-muted-foreground text-sm">{{ context.getValue() || t('table.emptyReferenceId') }}</span>
            </ng-template>

            <ng-template #createdAtCell let-context>
              {{ context.getValue() | date: 'medium' }}
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class TransactionsPage {
  private readonly _walletsService = inject(WalletsService);
  private readonly _transloco = inject(TranslocoService);

  protected readonly paginationState = signal<PaginationState>({ pageIndex: 0, pageSize: 10 });

  protected readonly transactionsResource = rxResource({
    params: () => ({
      page: this.paginationState().pageIndex,
      size: this.paginationState().pageSize,
    }),
    stream: ({ params }) =>
      this._walletsService.getTransactions(params).pipe(
        timeout(12000),
        catchError(() => of<PageResponse<WalletTransaction>>({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 10, first: true, last: true }))
      ),
  });
  protected readonly idCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, string>>>('idCell');
  protected readonly typeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, WalletTransactionType>>>('typeCell');
  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, WalletTransactionStatus>>>('statusCell');
  protected readonly amountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, number>>>('amountCell');
  protected readonly referenceCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, string | null | undefined>>>('referenceCell');
  protected readonly createdAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, WalletTransaction, string>>>('createdAtCell');

  protected readonly totalElements = computed(() => this.transactionsResource.value()?.totalElements ?? 0);
  protected readonly rows = computed(() => this.transactionsResource.value()?.content ?? []);
  protected readonly totalVolume = computed(() => this.rows().reduce((sum, transaction) => sum + transaction.amount, 0));
  protected readonly topUps = computed(() => this.rows().filter((transaction) => transaction.type === 'TOPUP').length);
  protected readonly pendingCount = computed(() => this.rows().filter((transaction) => transaction.status === 'PENDING').length);

  protected readonly columns: ColumnDef<DataTableFeatures, WalletTransaction>[] = [
    { id: 'id', accessorKey: 'id', header: translateSignal('page.table.columns.id'), cell: () => this.idCell() },
    { id: 'type', accessorKey: 'type', header: translateSignal('page.table.columns.type'), cell: () => this.typeCell() },
    { id: 'amount', accessorKey: 'amount', header: translateSignal('page.table.columns.amount'), cell: () => this.amountCell() },
    { id: 'status', accessorKey: 'status', header: translateSignal('page.table.columns.status'), cell: () => this.statusCell() },
    { id: 'referenceId', accessorKey: 'referenceId', header: translateSignal('page.table.columns.referenceId'), cell: () => this.referenceCell() },
    { id: 'createdAt', accessorKey: 'createdAt', header: translateSignal('page.table.columns.createdAt'), cell: () => this.createdAtCell() },
  ];

  protected onStateChange(event: DataTableStateChangeEvent): void {
    this.paginationState.set(event.pagination);
  }

  protected translateType(type: WalletTransactionType): string {
    return this._transloco.translate(`transactions.type.${type}`);
  }

  protected translateStatus(status: WalletTransactionStatus): string {
    return this._transloco.translate(`transactions.status.${status}`);
  }

  protected formatCurrency(amount: number): string {
    return `NPR ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }
}
