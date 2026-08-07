import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthRole } from '@core/auth/auth.models';
import { AuthService } from '@core/auth/auth-service';
import { LanguageService } from '@core/config/language-service';
import { AnalyticsService } from '@core/services/analytics.service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideActivity,
  lucideBarChart2,
  lucideBusFront,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCreditCard,
  lucideMapPinned,
  lucideRefreshCw,
  lucideRoute,
  lucideUsers,
  lucideWallet,
} from '@ng-icons/lucide';
import {
  AnalyticsDashboardResponse,
  AnalyticsMetric,
  AnalyticsObjectResponse,
  AnalyticsTrendResponse,
  DashboardTransactionSummary,
  DashboardTripSummary,
} from '@shared/models/analytics';
import { BadgeVariants, HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { catchError, of } from 'rxjs';
import { OverviewMetricCard } from '@shared/components/metric-card/metric-card';

interface DashboardMetric {
  key: string;
  value: string;
  icon: string;
}

interface RoutePerformanceRow {
  id: string;
  name: string;
  code: string;
  trips: number;
  revenue: number;
}

interface FleetStatusRow {
  id: string;
  vehicle: string;
  status: string;
  route: string;
  lastPosition: string;
}

interface RecentActivityRow {
  id: string;
  type: 'trip' | 'transaction';
  title: string;
  subtitle: string;
  amount: string;
  status: string;
  date: string;
}

type TrendMetricFilter = AnalyticsMetric | 'ALL';

@Component({
  selector: 'yugo-dashboard-shell',
  imports: [
    CommonModule,
    RouterLink,
    NgIcon,
    TranslocoModule,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    NgApexchartsModule,
    OverviewMetricCard,
  ],
  template: `
    <div *transloco="let t; prefix: 'dashboard.analytics'" class="@container/main flex flex-1 flex-col gap-6">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="space-y-2">
          <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t(roleEyebrowKey()) }}</p>
          <div>
            <h1 class="text-3xl font-bold tracking-tight">{{ t('title') }}</h1>
            <p class="text-muted-foreground mt-1 max-w-2xl text-sm">{{ t(roleDescriptionKey()) }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <span hlmBadge variant="outline">{{ roleLabel() }}</span>
          <button type="button" hlmBtn variant="outline" size="sm" (click)="reloadAll()">
            <ng-icon name="lucideRefreshCw" />
            {{ t('actions.refresh') }}
          </button>
        </div>
      </header>

      @if (dashboardResource.isLoading()) {
        <section hlmCard class="flex min-h-64 items-center justify-center">
          <hlm-spinner />
        </section>
      } @else {
        <section class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          @for (metric of metrics(); track metric.key) {
            <adm-metric-card
              [title]="t('metrics.' + metric.key + '.title')"
              [value]="metric.value"
              [description]="t('metrics.' + metric.key + '.description')"
              [tooltip]="t('metrics.' + metric.key + '.tooltip')"
              [icon]="metric.icon"
            />
          }
        </section>

        @if (dashboardResource.error()) {
          <section hlmCard class="border-destructive/40 bg-destructive/5 p-5">
            <div class="flex items-start gap-3">
              <ng-icon name="lucideCircleAlert" class="text-destructive mt-0.5" />
              <div>
                <h2 class="font-semibold">{{ t('errors.dashboardTitle') }}</h2>
                <p class="text-muted-foreground text-sm">{{ t('errors.dashboardBody') }}</p>
              </div>
            </div>
          </section>
        }

      }

      @if (canUseAdvancedAnalytics()) {
        <section class="grid grid-cols-1 gap-4 @5xl/main:grid-cols-3">
          <article hlmCard class="@5xl/main:col-span-2">
            <div hlmCardHeader class="border-b">
              <div class="flex flex-col gap-4">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <h2 hlmCardTitle class="text-xl font-semibold">{{ t('trends.title') }}</h2>
                    <p hlmCardDescription>{{ t('trends.description') }}</p>
                  </div>
                  <button type="button" hlmBtn variant="ghost" size="sm" (click)="filtersExpanded.set(!filtersExpanded())">
                    {{ filtersExpanded() ? t('filters.hide') : t('filters.show') }}
                  </button>
                </div>
                @if (filtersExpanded()) {
                  <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <label class="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                      {{ t('filters.metric') }}
                      <select
                        class="h-10 rounded-lg border bg-background px-3 text-sm font-medium text-foreground"
                        [value]="trendMetric()"
                        (change)="setTrendMetric($any($event.target).value)"
                      >
                        @for (metric of trendMetricOptions; track metric) {
                          <option [value]="metric">{{ t('filters.metrics.' + metric) }}</option>
                        }
                      </select>
                    </label>

                    <label class="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                      {{ t('filters.granularity') }}
                      <select
                        class="h-10 rounded-lg border bg-background px-3 text-sm font-medium text-foreground"
                        [value]="trendGranularity()"
                        (change)="setTrendGranularity($any($event.target).value)"
                      >
                        @for (granularity of trendGranularityOptions; track granularity) {
                          <option [value]="granularity">{{ t('filters.granularities.' + granularity) }}</option>
                        }
                      </select>
                    </label>

                    <label class="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                      {{ t('filters.from') }}
                      <input
                        class="h-10 rounded-lg border bg-background px-3 text-sm font-medium text-foreground"
                        type="date"
                        [value]="trendFrom()"
                        (input)="setTrendFrom($any($event.target).value)"
                      />
                    </label>

                    <label class="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
                      {{ t('filters.to') }}
                      <input
                        class="h-10 rounded-lg border bg-background px-3 text-sm font-medium text-foreground"
                        type="date"
                        [value]="trendTo()"
                        (input)="setTrendTo($any($event.target).value)"
                      />
                    </label>

                    <div class="flex items-end">
                      <button type="button" hlmBtn variant="outline" class="h-10 w-full" (click)="resetTrendFilters()">
                        {{ t('filters.reset') }}
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
            <div hlmCardContent class="pt-4">
              @if (tripsTrendResource.isLoading() || revenueTrendResource.isLoading() || topupsTrendResource.isLoading()) {
                <div class="flex min-h-80 items-center justify-center">
                  <hlm-spinner />
                </div>
              } @else {
                <apx-chart
                  [series]="trendChart().series!"
                  [chart]="trendChart().chart!"
                  [xaxis]="trendChart().xaxis!"
                  [yaxis]="trendChart().yaxis!"
                  [stroke]="trendChart().stroke!"
                  [dataLabels]="trendChart().dataLabels!"
                  [legend]="trendChart().legend!"
                  [grid]="trendChart().grid!"
                  [colors]="trendChart().colors!"
                  [tooltip]="trendChart().tooltip!"
                />
              }
            </div>
          </article>

          <article hlmCard>
            <div hlmCardHeader class="border-b">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h2 hlmCardTitle class="text-xl font-semibold">{{ t('fleet.title') }}</h2>
                  <p hlmCardDescription>{{ t('fleet.description') }}</p>
                </div>
                <a
                  hlmBtn
                  size="sm"
                  variant="outline"
                  routerLink="/tracking"
                  class="shrink-0 gap-1.5"
                >
                  <ng-icon name="lucideMapPinned" class="text-base" />
                  Live map
                </a>
              </div>
            </div>
            <div hlmCardContent class="space-y-3 pt-4">
              @if (fleetResource.isLoading()) {
                <div class="flex min-h-60 items-center justify-center">
                  <hlm-spinner />
                </div>
              } @else if (fleetRows().length) {
                @for (vehicle of fleetRows(); track vehicle.id) {
                  <div class="rounded-xl border p-3">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <p class="font-medium">{{ vehicle.vehicle }}</p>
                        <p class="text-muted-foreground text-xs">{{ vehicle.route }}</p>
                      </div>
                      <span hlmBadge [variant]="fleetStatusVariant(vehicle.status)">{{ vehicle.status }}</span>
                    </div>
                    <p class="text-muted-foreground mt-2 text-xs">{{ vehicle.lastPosition }}</p>
                  </div>
                }
              } @else {
                <p class="text-muted-foreground py-10 text-center text-sm">{{ t('fleet.empty') }}</p>
              }
            </div>
          </article>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex items-center gap-2">
              <ng-icon name="lucideRoute" />
              <div>
                <h2 hlmCardTitle class="text-xl font-semibold">{{ t('routes.title') }}</h2>
                <p hlmCardDescription>{{ t('routes.description') }}</p>
              </div>
            </div>
          </div>
          <div hlmCardContent class="pt-4">
            @if (routesResource.isLoading()) {
              <div class="flex min-h-40 items-center justify-center">
                <hlm-spinner />
              </div>
            } @else if (routeRows().length) {
              <div class="overflow-hidden rounded-xl border">
                <table class="w-full text-sm">
                  <thead class="bg-muted/40 text-muted-foreground">
                    <tr>
                      <th class="px-4 py-3 text-left font-medium">{{ t('routes.columns.route') }}</th>
                      <th class="px-4 py-3 text-left font-medium">{{ t('routes.columns.trips') }}</th>
                      <th class="px-4 py-3 text-left font-medium">{{ t('routes.columns.revenue') }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y">
                    @for (route of routeRows(); track route.id) {
                      <tr>
                        <td class="px-4 py-3">
                          <div class="font-medium">{{ route.name }}</div>
                          <div class="text-muted-foreground text-xs">{{ route.code }}</div>
                        </td>
                        <td class="px-4 py-3 tabular-nums">{{ formatNumber(route.trips) }}</td>
                        <td class="px-4 py-3 tabular-nums">{{ formatMoney(route.revenue) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="text-muted-foreground py-10 text-center text-sm">{{ t('routes.empty') }}</p>
            }
          </div>
        </section>
      }

      @if (recentRows().length) {
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-xl font-semibold">{{ t('recent.title') }}</h2>
            <p hlmCardDescription>{{ t('recent.description') }}</p>
          </div>
          <div hlmCardContent class="pt-4">
            <div class="overflow-hidden rounded-xl border">
              <table class="w-full text-sm">
                <thead class="bg-muted/40 text-muted-foreground">
                  <tr>
                    <th class="px-4 py-3 text-left font-medium">{{ t('recent.columns.activity') }}</th>
                    <th class="px-4 py-3 text-left font-medium">{{ t('recent.columns.amount') }}</th>
                    <th class="px-4 py-3 text-left font-medium">{{ t('recent.columns.status') }}</th>
                    <th class="px-4 py-3 text-left font-medium">{{ t('recent.columns.date') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  @for (row of recentRows(); track row.id) {
                    <tr>
                      <td class="px-4 py-3">
                        <div class="font-medium">{{ row.title }}</div>
                        <div class="text-muted-foreground text-xs">{{ row.subtitle }}</div>
                      </td>
                      <td class="px-4 py-3 tabular-nums">{{ row.amount }}</td>
                      <td class="px-4 py-3">
                        <span hlmBadge variant="outline">{{ row.status }}</span>
                      </td>
                      <td class="px-4 py-3 text-muted-foreground">{{ row.date }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      }
    </div>
  `,
  providers: [
    provideIcons({
      lucideActivity,
      lucideBarChart2,
      lucideBusFront,
      lucideCircleAlert,
      lucideCircleCheck,
      lucideCreditCard,
      lucideMapPinned,
      lucideRefreshCw,
      lucideRoute,
      lucideUsers,
      lucideWallet,
    }),
  ],
})
export class YugoDashboardShell {
  private readonly _authService = inject(AuthService);
  private readonly _analyticsService = inject(AnalyticsService);
  private readonly _languageService = inject(LanguageService);

  protected readonly currentUser = this._authService.currentUser;
  protected readonly filtersExpanded = signal(false);
  protected readonly trendMetricOptions: TrendMetricFilter[] = ['ALL', 'TRIPS', 'REVENUE', 'TOPUPS'];
  protected readonly trendGranularityOptions = ['DAY', 'WEEK', 'MONTH'] as const;
  protected readonly trendMetric = signal<TrendMetricFilter>('ALL');
  protected readonly trendGranularity = signal<'DAY' | 'WEEK' | 'MONTH'>('DAY');
  protected readonly trendFrom = signal(this.defaultTrendRange().from);
  protected readonly trendTo = signal(this.defaultTrendRange().to);
  protected readonly trendFilterParams = computed(() => ({
    metric: this.trendMetric(),
    granularity: this.trendGranularity(),
    from: this.trendFrom(),
    to: this.trendTo(),
  }));
  protected readonly role = computed<AuthRole | 'UNKNOWN'>(() => this.currentUser()?.role ?? 'UNKNOWN');
  protected readonly dashboardRole = computed(() => {
    const dashboardRole = this.dashboardResource.value()?.role;
    if (dashboardRole) return dashboardRole;
    if (this.role() === 'ORG_OWNER' || this.role() === 'ORG_MANAGER') return 'ORG';
    return this.role();
  });
  protected readonly canUseAdvancedAnalytics = computed(() =>
    ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'].includes(this.role())
  );

  protected readonly dashboardResource = rxResource({
    stream: () => this._analyticsService.getDashboard().pipe(catchError(() => of(null as AnalyticsDashboardResponse | null))),
  });

  protected readonly tripsTrendResource = rxResource({
    params: () => ({ enabled: this.canUseAdvancedAnalytics(), filters: this.trendFilterParams() }),
    stream: ({ params }) =>
      (params.enabled && this.shouldLoadMetric('TRIPS', params.filters.metric)
        ? this._analyticsService.getTrends(this.trendParams('TRIPS', params.filters))
        : of(this.emptyTrend('TRIPS'))
      ).pipe(catchError(() => of(this.emptyTrend('TRIPS')))),
  });

  protected readonly revenueTrendResource = rxResource({
    params: () => ({ enabled: this.canUseAdvancedAnalytics(), filters: this.trendFilterParams() }),
    stream: ({ params }) =>
      (params.enabled && this.shouldLoadMetric('REVENUE', params.filters.metric)
        ? this._analyticsService.getTrends(this.trendParams('REVENUE', params.filters))
        : of(this.emptyTrend('REVENUE'))
      ).pipe(catchError(() => of(this.emptyTrend('REVENUE')))),
  });

  protected readonly topupsTrendResource = rxResource({
    params: () => ({ enabled: this.canUseAdvancedAnalytics(), filters: this.trendFilterParams() }),
    stream: ({ params }) =>
      (params.enabled && this.shouldLoadMetric('TOPUPS', params.filters.metric)
        ? this._analyticsService.getTrends(this.trendParams('TOPUPS', params.filters))
        : of(this.emptyTrend('TOPUPS'))
      ).pipe(catchError(() => of(this.emptyTrend('TOPUPS')))),
  });

  protected readonly routesResource = rxResource({
    params: () => ({ enabled: this.canUseAdvancedAnalytics() }),
    stream: ({ params }) =>
      (params.enabled ? this._analyticsService.getRoutePerformance() : of({} as AnalyticsObjectResponse)).pipe(
        catchError(() => of({} as AnalyticsObjectResponse))
      ),
  });

  protected readonly fleetResource = rxResource({
    params: () => ({ enabled: this.canUseAdvancedAnalytics() }),
    stream: ({ params }) =>
      (params.enabled ? this._analyticsService.getFleetStatus() : of({} as AnalyticsObjectResponse)).pipe(
        catchError(() => of({} as AnalyticsObjectResponse))
      ),
  });

  protected readonly metrics = computed<DashboardMetric[]>(() => {
    const dashboard = this.dashboardResource.value();
    const role = this.dashboardRole();

    if (!dashboard) {
      return this.emptyMetrics();
    }

    if (role === 'PASSENGER' && dashboard.role === 'PASSENGER') {
      return [
        this.metric('personalTrips', 'lucideBusFront', dashboard.totalTrips, false),
        this.metric('walletBalance', 'lucideWallet', dashboard.walletBalance, true, dashboard.currency ?? 'NPR'),
        this.metric('completedTrips', 'lucideCircleCheck', dashboard.completedTrips, false),
        this.metric('activeTrips', 'lucideActivity', dashboard.hasActiveTrip ? 1 : 0, false),
      ];
    }

    if (role === 'OPERATOR' && dashboard.role === 'OPERATOR') {
      return [
        this.metric('shiftTrips', 'lucideBusFront', dashboard.passengersToday, false),
        this.metric('activeTrips', 'lucideActivity', dashboard.activePassengersNow, false),
        this.metric('handledTrips', 'lucideCircleCheck', dashboard.totalTripsHandled, false),
        this.metric('shiftRevenue', 'lucideCreditCard', dashboard.fareCollectedToday, true),
      ];
    }

    if (role === 'ORG' && dashboard.role === 'ORG') {
      return [
        this.metric('orgTrips', 'lucideBusFront', dashboard.tripsToday, false),
        this.metric('orgRevenue', 'lucideCreditCard', dashboard.revenueToday, true),
        this.metric('fleetActive', 'lucideActivity', dashboard.activeVehiclesNow, false),
        this.metric('orgVehicles', 'lucideMapPinned', dashboard.totalVehicles, false),
      ];
    }

    if (dashboard.role !== 'ADMIN') {
      return this.emptyMetrics();
    }

    return [
      this.metric('platformTrips', 'lucideBusFront', dashboard.tripsToday, false),
      this.metric('platformRevenue', 'lucideCreditCard', dashboard.platformRevenueToday, true),
      this.metric('passengers', 'lucideUsers', dashboard.totalPassengers, false),
      this.metric('activeFleet', 'lucideActivity', dashboard.activeBusesOnline, false),
    ];
  });

  protected readonly trendChart = computed<ApexOptions>(() => {
    const trips = this.tripsTrendResource.value() ?? this.emptyTrend('TRIPS');
    const revenue = this.revenueTrendResource.value() ?? this.emptyTrend('REVENUE');
    const topups = this.topupsTrendResource.value() ?? this.emptyTrend('TOPUPS');
    const selectedMetric = this.trendMetric();
    const activeTrends = [
      ...(this.shouldShowMetric('TRIPS', selectedMetric) ? [trips] : []),
      ...(this.shouldShowMetric('REVENUE', selectedMetric) ? [revenue] : []),
      ...(this.shouldShowMetric('TOPUPS', selectedMetric) ? [topups] : []),
    ];
    const labels = this.mergeTrendLabels(activeTrends);
    const series = [
      ...(this.shouldShowMetric('TRIPS', selectedMetric)
        ? [{ name: 'Trips', data: this.valuesForLabels(trips, labels, 'count') }]
        : []),
      ...(this.shouldShowMetric('REVENUE', selectedMetric)
        ? [{ name: 'Revenue', data: this.valuesForLabels(revenue, labels, 'value') }]
        : []),
      ...(this.shouldShowMetric('TOPUPS', selectedMetric)
        ? [{ name: 'Topups', data: this.valuesForLabels(topups, labels, 'value') }]
        : []),
    ];

    return {
      series: series.length ? series : [{ name: 'No data', data: [0] }],
      chart: {
        type: 'area',
        height: 330,
        toolbar: { show: false },
        fontFamily: 'inherit',
      },
      colors: ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'],
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 3 },
      xaxis: {
        categories: labels,
        labels: { style: { colors: 'hsl(var(--muted-foreground))' } },
      },
      yaxis: {
        labels: { style: { colors: 'hsl(var(--muted-foreground))' } },
      },
      grid: { borderColor: 'hsl(var(--border))', strokeDashArray: 4 },
      legend: { position: 'top', horizontalAlign: 'left' },
      tooltip: { theme: 'light' },
    };
  });

  protected readonly recentRows = computed<RecentActivityRow[]>(() => {
    const dashboard = this.dashboardResource.value();
    if (!dashboard) return [];

    if (dashboard.role === 'PASSENGER') {
      return [
        ...(dashboard.activeTrip ? [this.tripToRecentRow(dashboard.activeTrip, 'Active trip')] : []),
        ...dashboard.recentTrips.map((trip) => this.tripToRecentRow(trip, 'Trip')),
        ...dashboard.recentTransactions.map((transaction) => this.transactionToRecentRow(transaction)),
      ].slice(0, 8);
    }

    if (dashboard.role === 'OPERATOR') {
      return dashboard.recentPassengers.map((trip) => this.tripToRecentRow(trip, 'Passenger trip')).slice(0, 8);
    }

    if (dashboard.role === 'ORG' || dashboard.role === 'ADMIN') {
      return dashboard.recentTrips.map((trip) => this.tripToRecentRow(trip, 'Trip')).slice(0, 8);
    }

    return [];
  });

  protected readonly routeRows = computed<RoutePerformanceRow[]>(() =>
    this.extractList(this.routesResource.value() ?? {})
      .slice(0, 8)
      .map((item, index) => ({
        id: this.readString(item, ['id', 'routeId', 'code', 'routeCode']) || `route-${index}`,
        name: this.readString(item, ['routeName', 'name', 'label']) || 'Route',
        code: this.readString(item, ['routeCode', 'code', 'shortName']) || '-',
        trips: this.readNumber(item, ['trips', 'tripCount', 'totalTrips', 'count']),
        revenue: this.readNumber(item, ['revenue', 'totalRevenue', 'fareRevenue', 'value']),
      }))
  );

  protected readonly fleetRows = computed<FleetStatusRow[]>(() =>
    this.dashboardVehicleRows() ??
    this.extractList(this.fleetResource.value() ?? {})
      .slice(0, 6)
      .map((item, index) => {
        const latitude = this.readNumber(item, ['latitude', 'lat', 'lastLatitude', 'position.latitude']);
        const longitude = this.readNumber(item, ['longitude', 'lng', 'lastLongitude', 'position.longitude']);

        return {
          id: this.readString(item, ['id', 'vehicleId', 'registrationNumber']) || `vehicle-${index}`,
          vehicle: this.readString(item, ['registrationNumber', 'vehicleNumber', 'vehicleId', 'name']) || 'Vehicle',
          status: this.readString(item, ['status', 'tripStatus', 'activeTripStatus']) || 'UNKNOWN',
          route: this.readString(item, ['routeName', 'routeCode', 'route']) || 'No route',
          lastPosition: latitude || longitude ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` : 'No GPS position',
        };
      })
  );

  protected reloadAll(): void {
    this.dashboardResource.reload();
    this.tripsTrendResource.reload();
    this.revenueTrendResource.reload();
    this.topupsTrendResource.reload();
    this.routesResource.reload();
    this.fleetResource.reload();
  }

  protected setTrendMetric(metric: string): void {
    if (this.isTrendMetricFilter(metric)) {
      this.trendMetric.set(metric);
    }
  }

  protected setTrendGranularity(granularity: string): void {
    if (granularity === 'DAY' || granularity === 'WEEK' || granularity === 'MONTH') {
      this.trendGranularity.set(granularity);
    }
  }

  protected setTrendFrom(value: string): void {
    this.trendFrom.set(value);
  }

  protected setTrendTo(value: string): void {
    this.trendTo.set(value);
  }

  protected resetTrendFilters(): void {
    const range = this.defaultTrendRange();
    this.trendMetric.set('ALL');
    this.trendGranularity.set('DAY');
    this.trendFrom.set(range.from);
    this.trendTo.set(range.to);
  }

  protected roleLabel(): string {
    return this.dashboardRole().replaceAll('_', ' ');
  }

  protected roleEyebrowKey(): string {
    if (this.dashboardRole() === 'PASSENGER') return 'eyebrows.passenger';
    if (this.dashboardRole() === 'OPERATOR') return 'eyebrows.operator';
    if (this.dashboardRole() === 'ORG') return 'eyebrows.org';
    return 'eyebrows.admin';
  }

  protected roleDescriptionKey(): string {
    if (this.dashboardRole() === 'PASSENGER') return 'descriptions.passenger';
    if (this.dashboardRole() === 'OPERATOR') return 'descriptions.operator';
    if (this.dashboardRole() === 'ORG') return 'descriptions.org';
    return 'descriptions.admin';
  }

  protected fleetStatusVariant(status: string): NonNullable<BadgeVariants['variant']> {
    const normalized = status.toUpperCase();
    if (normalized === 'ACTIVE') return 'default';
    if (normalized === 'INACTIVE' || normalized === 'OFFLINE') return 'destructive';
    return 'outline';
  }

  protected formatNumber(value: number): string {
    return new Intl.NumberFormat(this.intlLocale()).format(value);
  }

  protected formatMoney(value: number | string | null | undefined, currency = 'NPR'): string {
    const amount = this.toNumber(value);
    return new Intl.NumberFormat(this.intlLocale(), {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  private intlLocale(): string {
    return this._languageService.currentLang() === 'np' ? 'ne-NP' : 'en-NP';
  }

  private metric(key: string, icon: string, rawValue: number | string | null | undefined, money: boolean, currency = 'NPR'): DashboardMetric {
    const value = this.toNumber(rawValue);
    return {
      key,
      icon,
      value: money ? this.formatMoney(value, currency) : this.formatNumber(value),
    };
  }

  private emptyMetrics(): DashboardMetric[] {
    return [
      this.metric('platformTrips', 'lucideBusFront', 0, false),
      this.metric('platformRevenue', 'lucideCreditCard', 0, true),
      this.metric('passengers', 'lucideUsers', 0, false),
      this.metric('activeFleet', 'lucideActivity', 0, false),
    ];
  }

  private tripToRecentRow(trip: DashboardTripSummary, title: string): RecentActivityRow {
    return {
      id: `trip-${trip.tripId}`,
      type: 'trip',
      title,
      subtitle: trip.vehicleId ? `Vehicle ${trip.vehicleId}` : `Trip ${trip.tripId}`,
      amount: this.formatMoney(trip.fare),
      status: trip.status ?? 'UNKNOWN',
      date: this.formatDate(trip.completedAt ?? trip.startedAt),
    };
  }

  private transactionToRecentRow(transaction: DashboardTransactionSummary): RecentActivityRow {
    return {
      id: `transaction-${transaction.id}`,
      type: 'transaction',
      title: transaction.type ?? 'Wallet transaction',
      subtitle: `Transaction ${transaction.id}`,
      amount: this.formatMoney(transaction.amount),
      status: transaction.status ?? 'UNKNOWN',
      date: this.formatDate(transaction.createdAt),
    };
  }

  private dashboardVehicleRows(): FleetStatusRow[] | null {
    const dashboard = this.dashboardResource.value();
    if (dashboard?.role !== 'ORG') return null;

    return dashboard.vehicleStats.slice(0, 6).map((vehicle) => ({
      id: vehicle.vehicleId,
      vehicle: vehicle.plateNumber || vehicle.vehicleId,
      status: vehicle.activeNow ? 'ACTIVE' : 'INACTIVE',
      route: `${this.formatNumber(vehicle.tripsToday)} trips today`,
      lastPosition: `${this.formatNumber(vehicle.tripsTotal)} total trips / ${this.formatMoney(vehicle.revenueTotal)} revenue`,
    }));
  }

  private trendParams(
    metric: AnalyticsMetric,
    filters: { granularity: 'DAY' | 'WEEK' | 'MONTH'; from: string; to: string }
  ) {
    return {
      metric,
      granularity: filters.granularity,
      from: filters.from,
      to: filters.to,
    };
  }

  private defaultTrendRange(): { from: string; to: string } {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - 13);

    return {
      from: this.toDateParam(from),
      to: this.toDateParam(to),
    };
  }

  private shouldLoadMetric(metric: AnalyticsMetric, selectedMetric: TrendMetricFilter): boolean {
    return selectedMetric === 'ALL' || selectedMetric === metric;
  }

  private shouldShowMetric(metric: AnalyticsMetric, selectedMetric: TrendMetricFilter): boolean {
    return selectedMetric === 'ALL' || selectedMetric === metric;
  }

  private isTrendMetricFilter(value: string): value is TrendMetricFilter {
    return value === 'ALL' || value === 'TRIPS' || value === 'REVENUE' || value === 'TOPUPS';
  }

  private toDateParam(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private emptyTrend(metric: AnalyticsMetric): AnalyticsTrendResponse {
    return {
      metric,
      granularity: 'DAY',
      data: [],
      totalCount: 0,
    };
  }

  private mergeTrendLabels(trends: AnalyticsTrendResponse[]): string[] {
    const labels = trends.flatMap((trend) => trend.data.map((point) => point.label)).filter(Boolean);
    return [...new Set(labels)];
  }

  private valuesForLabels(
    trend: AnalyticsTrendResponse,
    labels: string[],
    field: 'count' | 'value'
  ): number[] {
    const points = new Map(trend.data.map((point) => [point.label, Number(point[field] ?? 0)]));
    return labels.length ? labels.map((label) => points.get(label) ?? 0) : [0];
  }

  private toNumber(value: number | string | null | undefined): number {
    const numeric = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(numeric) ? numeric : 0;
  }

  private formatDate(value: string | null | undefined): string {
    if (!value) return '-';
    const timestamp = new Date(value);
    if (Number.isNaN(timestamp.getTime())) return '-';
    return new Intl.DateTimeFormat(this.intlLocale(), {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(timestamp);
  }

  private extractList(source: AnalyticsObjectResponse): AnalyticsObjectResponse[] {
    const candidates = ['content', 'data', 'items', 'routes', 'routeStats', 'fleet', 'vehicles', 'vehicleStats'];

    for (const key of candidates) {
      const value = source[key];
      if (Array.isArray(value)) {
        return value.filter(this.isObject);
      }
    }

    if (Array.isArray(source)) {
      return source.filter(this.isObject);
    }

    return [];
  }

  private readNumber(source: AnalyticsObjectResponse, paths: string[]): number {
    for (const path of paths) {
      const value = this.getPath(source, path);
      const numeric = typeof value === 'number' ? value : Number(value);
      if (Number.isFinite(numeric)) return numeric;
    }

    return 0;
  }

  private readString(source: AnalyticsObjectResponse, paths: string[]): string {
    for (const path of paths) {
      const value = this.getPath(source, path);
      if (typeof value === 'string' && value.trim().length) return value;
      if (typeof value === 'number' && Number.isFinite(value)) return String(value);
    }

    return '';
  }

  private getPath(source: AnalyticsObjectResponse, path: string): unknown {
    return path.split('.').reduce<unknown>((current, segment) => {
      if (!this.isObject(current)) return undefined;
      return current[segment];
    }, source);
  }

  private isObject(value: unknown): value is AnalyticsObjectResponse {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
