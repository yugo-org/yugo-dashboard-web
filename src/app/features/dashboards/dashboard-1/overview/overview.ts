import { Component, TemplateRef, computed, viewChild } from '@angular/core';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { YUGO_BUSES, YUGO_OPERATORS, YUGO_ROUTES, YUGO_TRIPS, YUGO_USERS } from '@core/mock/yugo-ops-data';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeIndianRupee, lucideBus, lucideRoute, lucideUsers } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexOptions } from 'ng-apexcharts';
import { OverviewMetricCard } from './components/metric-card';

interface TripRow {
  id: string;
  user: string;
  route: string;
  operator: string;
  fare: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

@Component({
  selector: 'adm-dashboard1-overview',
  imports: [OverviewMetricCard, HlmCardImports, HlmBadgeImports, NgApexchartsModule, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideUsers, lucideRoute, lucideBadgeIndianRupee, lucideBus })],
  templateUrl: './overview.html',
})
export class OverviewDashboard {
  protected readonly statusCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, TripRow, TripRow['status']>>>(
    'statusCell',
  );

  protected readonly cards = computed(() => [
    {
      title: 'dashboard1.adminOverview.cards.totalUsers.title',
      tooltip: 'dashboard1.adminOverview.cards.totalUsers.tooltip',
      value: String(YUGO_USERS.length),
      description: 'dashboard1.adminOverview.cards.totalUsers.description',
      icon: 'lucideUsers',
      chartData: [1, 2, 2, 3, 4, 5],
      chartColor: 'var(--color-chart-teal)',
      trendValue: '+12%',
      trendUp: true,
    },
    {
      title: 'dashboard1.adminOverview.cards.liveRoutes.title',
      tooltip: 'dashboard1.adminOverview.cards.liveRoutes.tooltip',
      value: String(YUGO_ROUTES.length),
      description: 'dashboard1.adminOverview.cards.liveRoutes.description',
      icon: 'lucideRoute',
      chartData: [1, 1, 2, 3, 4, 5],
      chartColor: 'var(--color-chart-azure)',
      trendValue: '+6%',
      trendUp: true,
    },
    {
      title: 'dashboard1.adminOverview.cards.tripRevenue.title',
      tooltip: 'dashboard1.adminOverview.cards.tripRevenue.tooltip',
      value: `NPR ${YUGO_TRIPS.reduce((sum, trip) => sum + trip.fare, 0)}`,
      description: 'dashboard1.adminOverview.cards.tripRevenue.description',
      icon: 'lucideBadgeIndianRupee',
      chartData: [30, 45, 60, 25, 20, 60],
      chartColor: 'var(--color-chart-teal)',
      trendValue: '+8%',
      trendUp: true,
    },
    {
      title: 'dashboard1.adminOverview.cards.trackedBuses.title',
      tooltip: 'dashboard1.adminOverview.cards.trackedBuses.tooltip',
      value: String(YUGO_BUSES.length),
      description: 'dashboard1.adminOverview.cards.trackedBuses.description',
      icon: 'lucideBus',
      chartData: [1, 2, 1, 3, 2, 3],
      chartColor: 'var(--color-chart-azure)',
      trendValue: '-2%',
      trendUp: false,
    },
  ]);

  protected readonly routeRevenueChart = computed<ApexOptions>(() => ({
    chart: { type: 'area', height: 250, toolbar: { show: false }, zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.08, stops: [20, 100, 100, 100] },
    },
    grid: { borderColor: 'var(--color-border)' },
    legend: { show: false },
    xaxis: { categories: YUGO_ROUTES.map((route) => route.routeNumber), axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { show: false },
    colors: ['var(--color-chart-teal)'],
    series: [
      {
        name: 'Revenue',
        data: YUGO_ROUTES.map((route) =>
          YUGO_TRIPS.filter((trip) => trip.routeId === route.id).reduce((sum, trip) => sum + trip.fare, 0),
        ),
      },
    ],
  }));

  protected readonly fleetChart = computed<ApexOptions>(() => ({
    chart: { type: 'bar', height: 250, toolbar: { show: false } },
    plotOptions: { bar: { horizontal: false, columnWidth: '52%', borderRadius: 6, distributed: true } },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: { borderColor: 'var(--color-border)' },
    xaxis: {
      categories: YUGO_BUSES.map((bus) => bus.busId),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: 'var(--muted-foreground)', fontSize: '12px' } },
    },
    yaxis: { show: false },
    colors: ['var(--color-chart-azure)', 'var(--color-chart-teal)', 'var(--color-chart-azure)'],
    series: [{ name: 'Speed', data: YUGO_BUSES.map((bus) => bus.speedKmh) }],
  }));

  protected readonly trips = computed<TripRow[]>(() =>
    YUGO_TRIPS.map((trip) => {
      const route = YUGO_ROUTES.find((entry) => entry.id === trip.routeId);
      return {
        id: trip.id,
        user: YUGO_USERS.find((user) => user.id === trip.userId)?.name ?? trip.userId,
        route: route?.routeNumber ?? `Route ${trip.routeId}`,
        operator: YUGO_OPERATORS.find((operator) => operator.id === route?.operatorId)?.orgName ?? 'Unassigned',
        fare: `NPR ${trip.fare}`,
        status: trip.status,
      };
    }),
  );

  protected readonly tripColumns: ColumnDef<DataTableFeatures, TripRow>[] = [
    { id: 'user', accessorKey: 'user', header: translateSignal('dashboard1.adminOverview.table.columns.user') },
    { id: 'route', accessorKey: 'route', header: translateSignal('dashboard1.adminOverview.table.columns.route') },
    { id: 'operator', accessorKey: 'operator', header: translateSignal('dashboard1.adminOverview.table.columns.operator') },
    { id: 'fare', accessorKey: 'fare', header: translateSignal('dashboard1.adminOverview.table.columns.fare') },
    { id: 'status', accessorKey: 'status', header: translateSignal('dashboard1.adminOverview.table.columns.status'), cell: () => this.statusCell() },
  ];

  protected readonly operatorLoad = computed(() =>
    YUGO_OPERATORS.map((operator) => ({
      id: operator.id,
      name: operator.orgName,
      routes: YUGO_ROUTES.filter((route) => route.operatorId === operator.id).length,
      share: Math.round((YUGO_ROUTES.filter((route) => route.operatorId === operator.id).length / YUGO_ROUTES.length) * 100),
    })),
  );
}
