import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { YUGO_BUSES, YUGO_OPERATORS, YUGO_ROUTES, YUGO_TRANSACTIONS, YUGO_TRIPS, YUGO_USERS } from '@core/mock/yugo-ops-data';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBadgeIndianRupee,
  lucideBus,
  lucideDownload,
  lucideFilter,
  lucideRoute,
  lucideUsers,
} from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';

interface OperatorTripRow {
  id: string;
  rider: string;
  route: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  time: string;
  amount: string;
}

@Component({
  selector: 'adm-dashboard-2',
  imports: [HlmButtonImports, NgIcon, HlmBadgeImports, HlmCardImports, NgApexchartsModule, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideFilter, lucideDownload, lucideUsers, lucideRoute, lucideBadgeIndianRupee, lucideBus })],
  templateUrl: './dashboard-2.html',
})
export default class Dashboard2 {
  private readonly _authService = inject(AuthService);

  private readonly operatorId = computed(() => this._authService.currentUser()?.orgId ?? '1');

  protected readonly operator = computed(
    () => YUGO_OPERATORS.find((entry) => entry.id === this.operatorId()) ?? YUGO_OPERATORS[0],
  );
  protected readonly routes = computed(() => YUGO_ROUTES.filter((route) => route.operatorId === this.operatorId()));
  protected readonly routeIds = computed(() => new Set(this.routes().map((route) => route.id)));
  protected readonly trips = computed(() => YUGO_TRIPS.filter((trip) => this.routeIds().has(trip.routeId)));
  protected readonly buses = computed(() => YUGO_BUSES.filter((bus) => this.routeIds().has(bus.routeId)));
  protected readonly transactions = computed(() =>
    YUGO_TRANSACTIONS.filter((transaction) => transaction.routeId && this.routeIds().has(transaction.routeId)),
  );

  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OperatorTripRow, OperatorTripRow['status']>>>(
      'statusCell',
    );

  protected readonly statCards = computed(() => [
    {
      icon: 'lucideRoute',
      label: 'dashboard2.operatorOverview.cards.assignedRoutes.title',
      value: String(this.routes().length),
      change: '+4%',
      positive: true,
      description: 'dashboard2.operatorOverview.cards.assignedRoutes.description',
    },
    {
      icon: 'lucideUsers',
      label: 'dashboard2.operatorOverview.cards.tripsServed.title',
      value: String(this.trips().length),
      change: '+9%',
      positive: true,
      description: 'dashboard2.operatorOverview.cards.tripsServed.description',
    },
    {
      icon: 'lucideBadgeIndianRupee',
      label: 'dashboard2.operatorOverview.cards.revenue.title',
      value: `NPR ${this.trips().reduce((sum, trip) => sum + trip.fare, 0)}`,
      change: '+7%',
      positive: true,
      description: 'dashboard2.operatorOverview.cards.revenue.description',
    },
    {
      icon: 'lucideBus',
      label: 'dashboard2.operatorOverview.cards.fleetOnline.title',
      value: String(this.buses().length),
      change: '-1%',
      positive: false,
      description: 'dashboard2.operatorOverview.cards.fleetOnline.description',
    },
  ]);

  protected readonly revenueChart = computed<ApexOptions>(() => ({
    chart: { type: 'bar', height: 280, toolbar: { show: false }, background: 'transparent' },
    grid: { borderColor: 'var(--color-border)', strokeDashArray: 4 },
    plotOptions: { bar: { horizontal: false, columnWidth: '42%', borderRadius: 4 } },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    xaxis: {
      categories: this.routes().map((route) => route.routeNumber),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: 'var(--muted-foreground)' } },
    },
    yaxis: {
      labels: {
        style: { colors: 'var(--muted-foreground)' },
        formatter: (value: number) => `NPR ${value}`,
      },
    },
    fill: { opacity: 1 },
    colors: ['var(--color-chart-azure)', 'var(--color-chart-teal)'],
    legend: { position: 'bottom', labels: { colors: 'var(--foreground)' } },
    tooltip: { theme: 'dark' },
    series: [
      {
        name: 'Trip revenue',
        data: this.routes().map((route) =>
          this.trips()
            .filter((trip) => trip.routeId === route.id)
            .reduce((sum, trip) => sum + trip.fare, 0),
        ),
      },
      {
        name: 'Transactions',
        data: this.routes().map((route) =>
          this.transactions()
            .filter((transaction) => transaction.routeId === route.id)
            .reduce((sum, transaction) => sum + transaction.amountNpr, 0),
        ),
      },
    ],
  }));

  protected readonly fleetMixChart = computed<ApexOptions>(() => ({
    series: this.buses().map((bus) => bus.batteryPct),
    labels: this.buses().map((bus) => bus.busId),
    chart: { type: 'donut', height: 320, background: 'transparent' },
    colors: ['var(--color-chart-azure)', 'var(--color-chart-orange)', 'var(--color-chart-teal)', 'var(--color-chart-amber)'],
    plotOptions: {
      pie: {
        donut: {
          size: '75%',
          labels: {
            show: true,
            name: { show: false },
            value: {
              show: true,
              fontSize: '32px',
              fontWeight: 'bold',
              color: 'var(--foreground)',
              formatter(val: string) {
                return `${Math.round(Number(val))}%`;
              },
            },
            total: {
              show: true,
              showAlways: true,
              label: 'Avg battery',
              fontSize: '14px',
              color: 'var(--muted-foreground)',
              formatter: () => {
                const avg = this.buses().length
                  ? Math.round(this.buses().reduce((sum, bus) => sum + bus.batteryPct, 0) / this.buses().length)
                  : 0;
                return `${avg}%`;
              },
            },
          },
        },
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: false },
    legend: { show: false },
    tooltip: { theme: 'dark' },
  }));

  protected readonly recentTrips = computed<OperatorTripRow[]>(() =>
    this.trips().map((trip) => ({
      id: trip.id,
      rider: YUGO_USERS.find((user) => user.id === trip.userId)?.name ?? trip.userId,
      route: YUGO_ROUTES.find((route) => route.id === trip.routeId)?.routeNumber ?? `Route ${trip.routeId}`,
      status: trip.status,
      time: new Date(trip.boardedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      amount: `NPR ${trip.fare}`,
    })),
  );

  protected readonly tripColumns: ColumnDef<DataTableFeatures, OperatorTripRow>[] = [
    { id: 'rider', accessorKey: 'rider', header: translateSignal('dashboard2.operatorOverview.table.columns.rider') },
    { id: 'route', accessorKey: 'route', header: translateSignal('dashboard2.operatorOverview.table.columns.route') },
    { id: 'status', accessorKey: 'status', header: translateSignal('dashboard2.operatorOverview.table.columns.status'), cell: () => this.statusCell() },
    { id: 'time', accessorKey: 'time', header: translateSignal('dashboard2.operatorOverview.table.columns.time') },
    { id: 'amount', accessorKey: 'amount', header: translateSignal('dashboard2.operatorOverview.table.columns.amount') },
  ];

  protected readonly completionRate = computed(() => {
    const trips = this.trips();
    if (!trips.length) return 0;
    return Math.round((trips.filter((trip) => trip.status === 'COMPLETED').length / trips.length) * 100);
  });

  protected readonly activeFleet = computed(() => {
    const cutoff = Date.now() - 6 * 60000;
    return this.buses().filter((bus) => new Date(bus.updatedAt).getTime() > cutoff).length;
  });
}
