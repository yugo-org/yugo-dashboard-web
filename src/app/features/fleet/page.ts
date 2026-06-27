import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_ROUTES } from '@core/mock/yugo-ops-data';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideActivity, lucideBattery, lucideBus, lucideGauge, lucideRoute } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface FleetRow {
  id: string;
  bus: string;
  route: string;
  speed: string;
  heading: string;
  battery: string;
  updated: string;
}

@Component({
  selector: 'yugo-fleet-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [
    provideIcons({
      lucideActivity,
      lucideBattery,
      lucideBus,
      lucideGauge,
      lucideRoute,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'fleet.page'" class="@container/main flex flex-1 flex-col gap-6">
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
          [title]="t('metrics.trackedBuses.title')"
          value="{{ rows().length }}"
          [description]="t('metrics.trackedBuses.description')"
          icon="lucideBus"
          [tooltip]="t('metrics.trackedBuses.tooltip')"
          trendValue="+6%"
          [trendUp]="true"
          [chartData]="[2, 3, 3, 4, 5, 5]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.averageSpeed.title')"
          value="{{ averageSpeed() }} km/h"
          [description]="t('metrics.averageSpeed.description')"
          icon="lucideGauge"
          [tooltip]="t('metrics.averageSpeed.tooltip')"
          trendValue="+3%"
          [trendUp]="true"
          [chartData]="[20, 24, 23, 28, 31, 34]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.averageBattery.title')"
          value="{{ averageBattery() }}%"
          [description]="t('metrics.averageBattery.description')"
          icon="lucideBattery"
          [tooltip]="t('metrics.averageBattery.tooltip')"
          trendValue="-1%"
          [trendUp]="false"
          [chartData]="[90, 86, 81, 78, 72, 68]"
          chartColor="hsl(var(--destructive))"
        />
        <adm-metric-card
          [title]="t('metrics.activeRoutes.title')"
          value="{{ activeRoutes() }}"
          [description]="t('metrics.activeRoutes.description')"
          icon="lucideRoute"
          [tooltip]="t('metrics.activeRoutes.tooltip')"
          trendValue="+4%"
          [trendUp]="true"
          [chartData]="[1, 1, 2, 2, 3, 3]"
          chartColor="hsl(var(--primary))"
        />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #busCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.bus }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.route }}</span>
              </div>
            </ng-template>

            <ng-template #batteryCell let-context>
              <span
                hlmBadge
                variant="outline"
                [class.text-green-700]="batteryValue(context.getValue()) >= 80"
                [class.text-amber-700]="batteryValue(context.getValue()) >= 60 && batteryValue(context.getValue()) < 80"
                [class.text-destructive]="batteryValue(context.getValue()) < 60"
              >
                {{ context.getValue() }}
              </span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class FleetPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly busCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, FleetRow, string>>>('busCell');
  protected readonly batteryCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, FleetRow, string>>>('batteryCell');

  protected readonly rows = computed<FleetRow[]>(() =>
    this._scope.buses().map((bus) => ({
      id: bus.busId,
      bus: bus.busId,
      route: this.routeName(bus.routeId),
      speed: `${bus.speedKmh} km/h`,
      heading: `${bus.headingDeg} deg`,
      battery: `${bus.batteryPct}%`,
      updated: this.relativeMinutes(bus.updatedAt),
    })),
  );

  protected readonly columns: ColumnDef<DataTableFeatures, FleetRow>[] = [
    {
      id: 'bus',
      accessorKey: 'bus',
      header: translateSignal('fleet.page.table.columns.vehicle'),
      cell: () => this.busCell(),
    },
    {
      id: 'speed',
      accessorKey: 'speed',
      header: translateSignal('fleet.page.table.columns.speed'),
    },
    {
      id: 'heading',
      accessorKey: 'heading',
      header: translateSignal('fleet.page.table.columns.heading'),
    },
    {
      id: 'battery',
      accessorKey: 'battery',
      header: translateSignal('fleet.page.table.columns.battery'),
      cell: () => this.batteryCell(),
    },
    {
      id: 'updated',
      accessorKey: 'updated',
      header: translateSignal('fleet.page.table.columns.updated'),
    },
  ];

  protected readonly averageSpeed = computed(() =>
    this._scope.buses().length
      ? Math.round(this._scope.buses().reduce((sum, bus) => sum + bus.speedKmh, 0) / this._scope.buses().length)
      : 0,
  );
  protected readonly averageBattery = computed(() =>
    this._scope.buses().length
      ? Math.round(this._scope.buses().reduce((sum, bus) => sum + bus.batteryPct, 0) / this._scope.buses().length)
      : 0,
  );
  protected readonly activeRoutes = computed(() => new Set(this._scope.buses().map((bus) => bus.routeId)).size);

  protected batteryValue(value: string): number {
    return Number.parseInt(value, 10);
  }

  private routeName(routeId: number): string {
    return YUGO_ROUTES.find((route) => route.id === routeId)?.routeNumber ?? `Route ${routeId}`;
  }

  private relativeMinutes(value: string): string {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
    return `${minutes} min ago`;
  }
}
