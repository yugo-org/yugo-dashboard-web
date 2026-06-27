import { Component, computed } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { YUGO_BUSES, YUGO_OPERATORS, YUGO_ROUTES, YUGO_TRANSACTIONS, YUGO_TRIPS, YUGO_USERS } from '@core/mock/yugo-ops-data';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexOptions } from 'ng-apexcharts';

@Component({
  selector: 'adm-dashboard1-analytics',
  imports: [HlmCardImports, NgApexchartsModule, TranslocoModule],
  templateUrl: './analytics.html',
})
export class AnalyticsDashboard {
  protected readonly riderTypeData = computed(() => {
    const types = ['REGULAR', 'STUDENT', 'ELDERLY'] as const;
    return types.map((type) => ({
      label: type,
      value: YUGO_USERS.filter((user) => user.userType === type).length,
      share: Math.round((YUGO_USERS.filter((user) => user.userType === type).length / YUGO_USERS.length) * 100),
    }));
  });

  protected readonly operatorRanking = computed(() =>
    YUGO_OPERATORS.map((operator) => {
      const routes = YUGO_ROUTES.filter((route) => route.operatorId === operator.id);
      const trips = YUGO_TRIPS.filter((trip) => routes.some((route) => route.id === trip.routeId));
      return {
        id: operator.id,
        name: operator.orgName,
        trips: trips.length,
        revenue: trips.reduce((sum, trip) => sum + trip.fare, 0),
      };
    }).sort((a, b) => b.revenue - a.revenue),
  );

  protected readonly walletMixChart = computed<ApexOptions>(() => ({
    chart: { type: 'donut', height: 280, toolbar: { show: false } },
    labels: ['Top up', 'Fare deduction', 'Refund'],
    series: [
      YUGO_TRANSACTIONS.filter((transaction) => transaction.type === 'TOP_UP').length,
      YUGO_TRANSACTIONS.filter((transaction) => transaction.type === 'FARE_DEDUCTION').length,
      YUGO_TRANSACTIONS.filter((transaction) => transaction.type === 'REFUND').length,
    ],
    legend: { position: 'bottom' },
    dataLabels: { enabled: false },
    colors: ['var(--color-chart-teal)', 'var(--color-chart-azure)', 'var(--color-chart-lime)'],
  }));

  protected readonly telemetryChart = computed<ApexOptions>(() => ({
    chart: { type: 'line', height: 280, toolbar: { show: false }, zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    grid: { borderColor: 'var(--color-border)' },
    legend: { show: false },
    xaxis: { categories: YUGO_BUSES.map((bus) => bus.busId), axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { show: false },
    colors: ['var(--color-chart-azure)'],
    series: [{ name: 'Battery', data: YUGO_BUSES.map((bus) => bus.batteryPct) }],
  }));
}
