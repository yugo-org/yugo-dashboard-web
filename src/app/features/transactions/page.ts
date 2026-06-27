import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_USERS } from '@core/mock/yugo-ops-data';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowDownCircle,
  lucideArrowUpCircle,
  lucideBadgeDollarSign,
  lucideRefreshCcw,
  lucideWallet,
} from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface TransactionRow {
  id: string;
  user: string;
  contact: string;
  type: 'TOP_UP' | 'FARE_DEDUCTION' | 'REFUND';
  amount: string;
  route: string;
  time: string;
}

@Component({
  selector: 'yugo-transactions-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [
    provideIcons({
      lucideArrowDownCircle,
      lucideArrowUpCircle,
      lucideBadgeDollarSign,
      lucideRefreshCcw,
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
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card
          [title]="t('metrics.transactions.title')"
          value="{{ rows().length }}"
          [description]="t('metrics.transactions.description')"
          icon="lucideWallet"
          [tooltip]="t('metrics.transactions.tooltip')"
          trendValue="+12%"
          [trendUp]="true"
          [chartData]="[4, 6, 5, 7, 8, 6]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.totalVolume.title')"
          value="NPR {{ totalVolume() }}"
          [description]="t('metrics.totalVolume.description')"
          icon="lucideBadgeDollarSign"
          [tooltip]="t('metrics.totalVolume.tooltip')"
          trendValue="+8%"
          [trendUp]="true"
          [chartData]="[2, 3, 5, 6, 6, 8]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.topUps.title')"
          value="{{ topUps() }}"
          [description]="t('metrics.topUps.description')"
          icon="lucideArrowUpCircle"
          [tooltip]="t('metrics.topUps.tooltip')"
          trendValue="+5%"
          [trendUp]="true"
          [chartData]="[1, 2, 2, 3, 4, 4]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.fareDeductions.title')"
          value="{{ deductions() }}"
          [description]="t('metrics.fareDeductions.description')"
          icon="lucideArrowDownCircle"
          [tooltip]="t('metrics.fareDeductions.tooltip')"
          trendValue="-2%"
          [trendUp]="false"
          [chartData]="[6, 5, 5, 4, 4, 3]"
          chartColor="hsl(var(--destructive))"
        />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #userCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.user }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.contact }}</span>
              </div>
            </ng-template>

            <ng-template #typeCell let-context>
              <span
                hlmBadge
                variant="outline"
                [class.text-green-700]="context.getValue() === 'TOP_UP'"
                [class.text-amber-700]="context.getValue() === 'REFUND'"
                [class.text-slate-700]="context.getValue() === 'FARE_DEDUCTION'"
              >
                {{ context.getValue() }}
              </span>
            </ng-template>

            <ng-template #amountCell let-context>
              <span class="font-medium">{{ context.getValue() }}</span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class TransactionsPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly userCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, TransactionRow, string>>>('userCell');
  protected readonly typeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, TransactionRow, TransactionRow['type']>>>('typeCell');
  protected readonly amountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, TransactionRow, string>>>('amountCell');

  protected readonly rows = computed<TransactionRow[]>(() =>
    this._scope.transactions().map((transaction) => {
      const user = YUGO_USERS.find((entry) => entry.id === transaction.userId);
      return {
        id: transaction.id,
        user: user?.name ?? transaction.userId,
        contact: user?.phone ?? '-',
        type: transaction.type,
        amount: `NPR ${new Intl.NumberFormat('en-US').format(transaction.amountNpr)}`,
        route: transaction.routeId ? this.routeName(transaction.routeId) : 'Wallet',
        time: this.formatDate(transaction.createdAt),
      };
    }),
  );

  protected readonly columns: ColumnDef<DataTableFeatures, TransactionRow>[] = [
    {
      id: 'user',
      accessorKey: 'user',
      header: translateSignal('transactions.page.table.columns.user'),
      cell: () => this.userCell(),
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: translateSignal('transactions.page.table.columns.type'),
      cell: () => this.typeCell(),
    },
    {
      id: 'amount',
      accessorKey: 'amount',
      header: translateSignal('transactions.page.table.columns.amount'),
      cell: () => this.amountCell(),
    },
    {
      id: 'route',
      accessorKey: 'route',
      header: translateSignal('transactions.page.table.columns.route'),
    },
    {
      id: 'time',
      accessorKey: 'time',
      header: translateSignal('transactions.page.table.columns.time'),
    },
  ];

  protected readonly totalVolume = computed(() =>
    new Intl.NumberFormat('en-US').format(this._scope.transactions().reduce((sum, transaction) => sum + transaction.amountNpr, 0)),
  );
  protected readonly topUps = computed(() => this._scope.transactions().filter((transaction) => transaction.type === 'TOP_UP').length);
  protected readonly deductions = computed(
    () => this._scope.transactions().filter((transaction) => transaction.type === 'FARE_DEDUCTION').length,
  );

  private routeName(routeId: number): string {
    return `KTM-00${routeId}`;
  }

  private formatDate(value: string): string {
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
