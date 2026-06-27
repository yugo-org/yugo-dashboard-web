import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_OPERATORS, YUGO_STOPS } from '@core/mock/yugo-ops-data';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitBranch, lucideMapPinned, lucideMoveRight, lucideRoute, lucideTickets } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface RouteRow {
  id: string;
  route: string;
  corridor: string;
  stops: string;
  fare: string;
  operator: string;
  status: string;
}

@Component({
  selector: 'yugo-routes-page',
  imports: [RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideGitBranch, lucideMapPinned, lucideMoveRight, lucideRoute, lucideTickets })],
  template: `
    <div *transloco="let t; prefix: 'routes.page'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card [title]="t('metrics.activeRoutes.title')" value="{{ activeRoutes() }}" [description]="t('metrics.activeRoutes.description')" icon="lucideRoute" [tooltip]="t('metrics.activeRoutes.tooltip')" trendValue="+6%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.totalStops.title')" value="{{ YUGO_STOPS.length }}" [description]="t('metrics.totalStops.description')" icon="lucideMapPinned" [tooltip]="t('metrics.totalStops.tooltip')" trendValue="+3%" [trendUp]="true" [chartData]="[3, 3, 4, 4, 5, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.averageStops.title')" value="{{ averageStops() }}" [description]="t('metrics.averageStops.description')" icon="lucideGitBranch" [tooltip]="t('metrics.averageStops.tooltip')" trendValue="+1%" [trendUp]="true" [chartData]="[8, 9, 10, 11, 12, 14]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.averageFare.title')" value="NPR {{ averageFare() }}" [description]="t('metrics.averageFare.description')" icon="lucideTickets" [tooltip]="t('metrics.averageFare.tooltip')" trendValue="+2%" [trendUp]="true" [chartData]="[2, 2, 2.2, 2.4, 2.6, 2.8]" chartColor="hsl(var(--primary))" />
      </div>

      <div class="grid gap-6 xl:grid-cols-[1.7fr_minmax(0,1fr)]">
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
                  <span class="text-muted-foreground text-xs">{{ context.row.original.operator }}</span>
                </div>
              </ng-template>
              <ng-template #statusCell let-context>
                <span hlmBadge variant="outline" class="text-green-700">{{ context.getValue() }}</span>
              </ng-template>
            </adm-data-table>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-xl font-semibold">{{ t('stops.title') }}</h2>
            <p hlmCardDescription>{{ t('stops.description') }}</p>
          </div>
          <div hlmCardContent class="space-y-3">
            @for (stop of YUGO_STOPS; track stop.id) {
              <div class="flex items-center justify-between rounded-lg border px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="bg-primary/10 text-primary rounded-md p-2">
                    <ng-icon name="lucideMapPinned" />
                  </div>
                  <span class="font-medium">{{ stop.name }}</span>
                </div>
                <span class="text-muted-foreground text-sm">#{{ stop.id }}</span>
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
})
export default class RoutesStopsPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly YUGO_STOPS = YUGO_STOPS;
  protected readonly routeCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, RouteRow, string>>>('routeCell');
  protected readonly statusCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, RouteRow, string>>>('statusCell');

  protected readonly rows = computed<RouteRow[]>(() =>
    this._scope.routes().map((route) => ({
      id: String(route.id),
      route: `${route.routeNumber} · ${route.name}`,
      corridor: `${route.originStop} → ${route.destinationStop}`,
      stops: `${route.stopCount}`,
      fare: `NPR ${route.farePerKm.toFixed(2)}`,
      operator: YUGO_OPERATORS.find((operator) => operator.id === route.operatorId)?.orgName ?? 'Unassigned',
      status: route.status,
    })),
  );

  protected readonly columns: ColumnDef<DataTableFeatures, RouteRow>[] = [
    { id: 'route', accessorKey: 'route', header: translateSignal('routes.page.table.columns.route'), cell: () => this.routeCell() },
    { id: 'corridor', accessorKey: 'corridor', header: translateSignal('routes.page.table.columns.direction') },
    { id: 'stops', accessorKey: 'stops', header: translateSignal('routes.page.table.columns.stops') },
    { id: 'fare', accessorKey: 'fare', header: translateSignal('routes.page.table.columns.fare') },
    { id: 'status', accessorKey: 'status', header: translateSignal('routes.page.table.columns.status'), cell: () => this.statusCell() },
  ];

  protected readonly activeRoutes = computed(() => this._scope.routes().filter((route) => route.status === 'ACTIVE').length);
  protected readonly averageStops = computed(() => {
    const routes = this._scope.routes();
    return routes.length ? Math.round(routes.reduce((sum, route) => sum + route.stopCount, 0) / routes.length) : 0;
  });
  protected readonly averageFare = computed(() => {
    const routes = this._scope.routes();
    return routes.length ? (routes.reduce((sum, route) => sum + route.farePerKm, 0) / routes.length).toFixed(2) : '0.00';
  });
}
