import { Component, TemplateRef, computed, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_OPERATORS, YUGO_ROUTES, YUGO_TRIPS } from '@core/mock/yugo-ops-data';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeDollarSign, lucideChartColumnIncreasing, lucideCircleCheck, lucideRoute } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface EvaluationRow {
  id: string;
  route: string;
  trips: string;
  revenue: string;
  completion: string;
  operator: string;
}

@Component({
  selector: 'yugo-evaluation-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBadgeDollarSign, lucideChartColumnIncreasing, lucideCircleCheck, lucideRoute })],
  template: `
    <div *transloco="let t; prefix: 'evaluation.page'" class="@container/main flex flex-1 flex-col gap-6">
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
        <adm-metric-card [title]="t('metrics.evaluatedRoutes.title')" value="{{ rows().length }}" [description]="t('metrics.evaluatedRoutes.description')" icon="lucideRoute" [tooltip]="t('metrics.evaluatedRoutes.tooltip')" trendValue="+5%" [trendUp]="true" [chartData]="[1, 2, 3, 3, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.completedTrips.title')" value="{{ completedTrips() }}" [description]="t('metrics.completedTrips.description')" icon="lucideCircleCheck" [tooltip]="t('metrics.completedTrips.tooltip')" trendValue="+7%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 4, 4]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.tripRevenue.title')" value="NPR {{ totalRevenue() }}" [description]="t('metrics.tripRevenue.description')" icon="lucideBadgeDollarSign" [tooltip]="t('metrics.tripRevenue.tooltip')" trendValue="+6%" [trendUp]="true" [chartData]="[50, 80, 110, 130, 160, 180]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.averageCompletion.title')" value="{{ averageCompletion() }}%" [description]="t('metrics.averageCompletion.description')" icon="lucideChartColumnIncreasing" [tooltip]="t('metrics.averageCompletion.tooltip')" trendValue="+2%" [trendUp]="true" [chartData]="[55, 60, 68, 72, 80, 84]" chartColor="hsl(var(--primary))" />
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
                <span class="text-muted-foreground text-xs">{{ context.row.original.operator }}</span>
              </div>
            </ng-template>
            <ng-template #completionCell let-context>
              <span hlmBadge variant="outline" [class.text-green-700]="completionValue(context.getValue()) >= 75" [class.text-amber-700]="completionValue(context.getValue()) < 75 && completionValue(context.getValue()) >= 40" [class.text-destructive]="completionValue(context.getValue()) < 40">
                {{ context.getValue() }}
              </span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class EvaluationPage {
  protected readonly routeCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, EvaluationRow, string>>>('routeCell');
  protected readonly completionCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, EvaluationRow, string>>>('completionCell');
  protected readonly rows = computed<EvaluationRow[]>(() =>
    YUGO_ROUTES.map((route) => {
      const trips = YUGO_TRIPS.filter((trip) => trip.routeId === route.id);
      const completed = trips.filter((trip) => trip.status === 'COMPLETED').length;
      return {
        id: String(route.id),
        route: route.name,
        trips: `${trips.length}`,
        revenue: `NPR ${trips.reduce((sum, trip) => sum + trip.fare, 0)}`,
        completion: trips.length ? `${Math.round((completed / trips.length) * 100)}%` : '0%',
        operator: YUGO_OPERATORS.find((operator) => operator.id === route.operatorId)?.orgName ?? 'Unassigned',
      };
    }),
  );
  protected readonly columns: ColumnDef<DataTableFeatures, EvaluationRow>[] = [
    { id: 'route', accessorKey: 'route', header: translateSignal('evaluation.page.table.columns.route'), cell: () => this.routeCell() },
    { id: 'trips', accessorKey: 'trips', header: translateSignal('evaluation.page.table.columns.trips') },
    { id: 'revenue', accessorKey: 'revenue', header: translateSignal('evaluation.page.table.columns.revenue') },
    { id: 'completion', accessorKey: 'completion', header: translateSignal('evaluation.page.table.columns.completion'), cell: () => this.completionCell() },
  ];
  protected readonly completedTrips = computed(() => YUGO_TRIPS.filter((trip) => trip.status === 'COMPLETED').length);
  protected readonly totalRevenue = computed(() => YUGO_TRIPS.reduce((sum, trip) => sum + trip.fare, 0));
  protected readonly averageCompletion = computed(() => {
    const values = this.rows().map((row) => this.completionValue(row.completion));
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  });
  protected completionValue(value: string): number {
    return Number.parseInt(value, 10);
  }
}
