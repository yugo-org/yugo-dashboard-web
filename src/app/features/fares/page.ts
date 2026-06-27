import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeDollarSign, lucideMap, lucideTickets, lucideWallet } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface FareRow {
  id: string;
  route: string;
  fareKm: string;
  stops: string;
  estimate: string;
  status: string;
}

@Component({
  selector: 'yugo-fares-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBadgeDollarSign, lucideMap, lucideTickets, lucideWallet })],
  template: `
    <div *transloco="let t; prefix: 'fares.page'" class="@container/main flex flex-1 flex-col gap-6">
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
        <adm-metric-card [title]="t('metrics.averageFare.title')" value="NPR {{ averageFare() }}" [description]="t('metrics.averageFare.description')" icon="lucideBadgeDollarSign" [tooltip]="t('metrics.averageFare.tooltip')" trendValue="+2%" [trendUp]="true" [chartData]="[2, 2.2, 2.3, 2.5, 2.6, 2.8]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.highestRate.title')" value="NPR {{ highestFare() }}" [description]="t('metrics.highestRate.description')" icon="lucideTickets" [tooltip]="t('metrics.highestRate.tooltip')" trendValue="+1%" [trendUp]="true" [chartData]="[2.2, 2.4, 2.5, 2.7, 2.9, 3]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.fareRoutes.title')" value="{{ rows().length }}" [description]="t('metrics.fareRoutes.description')" icon="lucideMap" [tooltip]="t('metrics.fareRoutes.tooltip')" trendValue="+4%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.averageEstimate.title')" value="NPR {{ averageEstimate() }}" [description]="t('metrics.averageEstimate.description')" icon="lucideWallet" [tooltip]="t('metrics.averageEstimate.tooltip')" trendValue="+3%" [trendUp]="true" [chartData]="[30, 35, 38, 42, 46, 50]" chartColor="hsl(var(--primary))" />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #routeCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.route }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.stops }} stops</span>
              </div>
            </ng-template>
            <ng-template #statusCell let-context>
              <span hlmBadge variant="outline" class="text-green-700">{{ context.getValue() }}</span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class FaresPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly routeCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, FareRow, string>>>('routeCell');
  protected readonly statusCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, FareRow, string>>>('statusCell');
  protected readonly rows = computed<FareRow[]>(() =>
    this._scope.routes().map((route) => ({
      id: String(route.id),
      route: route.name,
      fareKm: `NPR ${route.farePerKm.toFixed(2)}`,
      stops: `${route.stopCount}`,
      estimate: `NPR ${Math.round(route.stopCount * route.farePerKm * 1.8)}`,
      status: route.status,
    })),
  );
  protected readonly columns: ColumnDef<DataTableFeatures, FareRow>[] = [
    { id: 'route', accessorKey: 'route', header: translateSignal('fares.page.table.columns.route'), cell: () => this.routeCell() },
    { id: 'fareKm', accessorKey: 'fareKm', header: translateSignal('fares.page.table.columns.fareKm') },
    { id: 'estimate', accessorKey: 'estimate', header: translateSignal('fares.page.table.columns.estimate') },
    { id: 'status', accessorKey: 'status', header: translateSignal('fares.page.table.columns.status'), cell: () => this.statusCell() },
  ];
  protected readonly averageFare = computed(() => {
    const routes = this._scope.routes();
    return routes.length ? (routes.reduce((sum, route) => sum + route.farePerKm, 0) / routes.length).toFixed(2) : '0.00';
  });
  protected readonly highestFare = computed(() => {
    const fares = this._scope.routes().map((route) => route.farePerKm);
    return fares.length ? Math.max(...fares).toFixed(2) : '0.00';
  });
  protected readonly averageEstimate = computed(() => {
    const rows = this.rows();
    return rows.length ? Math.round(rows.reduce((sum, row) => sum + Number(row.estimate.replace(/[^\d]/g, '')), 0) / rows.length) : 0;
  });
}
