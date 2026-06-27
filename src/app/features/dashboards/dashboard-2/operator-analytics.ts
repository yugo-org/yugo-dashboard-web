import { Component, computed, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'adm-operator-dashboard-analytics',
  imports: [HlmCardImports, NgApexchartsModule, TranslocoModule],
  template: `
    <div *transloco="let t; prefix: 'dashboard2.operatorAnalytics'" class="@container/main flex flex-col gap-4">
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('routeCompletion.title') }}</h1>
            <p hlmCardDescription>{{ t('routeCompletion.description') }}</p>
          </header>
          <main hlmCardContent>
            <apx-chart
              [series]="completionChart().series!"
              [chart]="completionChart().chart!"
              [xaxis]="completionChart().xaxis!"
              [yaxis]="completionChart().yaxis!"
              [legend]="completionChart().legend!"
              [dataLabels]="completionChart().dataLabels!"
              [stroke]="completionChart().stroke!"
              [grid]="completionChart().grid!"
              [colors]="completionChart().colors!"
            />
          </main>
        </section>

        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('fareMovement.title') }}</h1>
            <p hlmCardDescription>{{ t('fareMovement.description') }}</p>
          </header>
          <main hlmCardContent class="flex items-center justify-center">
            <apx-chart
              [series]="walletMixChart().series!"
              [chart]="walletMixChart().chart!"
              [labels]="walletMixChart().labels!"
              [legend]="walletMixChart().legend!"
              [dataLabels]="walletMixChart().dataLabels!"
              [colors]="walletMixChart().colors!"
            />
          </main>
        </section>
      </div>

      <section hlmCard>
        <header hlmCardHeader>
          <h1 hlmCardTitle class="text-lg font-semibold">{{ t('routeRanking.title') }}</h1>
          <p hlmCardDescription>{{ t('routeRanking.description') }}</p>
        </header>
        <main hlmCardContent class="space-y-4">
          @for (item of routeRanking(); track item.id) {
            <div class="flex items-center justify-between gap-4 rounded-lg border p-4">
              <div class="min-w-0">
                <p class="truncate font-medium">{{ item.route }}</p>
                <p class="text-muted-foreground text-sm">{{ item.trips }} {{ t('routeRanking.trips') }}</p>
              </div>
              <div class="text-right">
                <p class="font-semibold">NPR {{ item.revenue }}</p>
                <p class="text-muted-foreground text-sm">{{ item.completion }}% {{ t('routeRanking.completion') }}</p>
              </div>
            </div>
          }
        </main>
      </section>
    </div>
  `,
})
export class OperatorAnalyticsDashboard {
  private readonly _scope = inject(YugoScopeService);

  protected readonly routeRanking = computed(() =>
    this._scope.routes().map((route) => {
      const trips = this._scope.trips().filter((trip) => trip.routeId === route.id);
      const completed = trips.filter((trip) => trip.status === 'COMPLETED').length;
      return {
        id: route.id,
        route: route.routeNumber,
        trips: trips.length,
        revenue: trips.reduce((sum, trip) => sum + trip.fare, 0),
        completion: trips.length ? Math.round((completed / trips.length) * 100) : 0,
      };
    }),
  );

  protected readonly completionChart = computed<ApexOptions>(() => ({
    chart: { type: 'line', height: 280, toolbar: { show: false }, zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    grid: { borderColor: 'var(--color-border)' },
    legend: { show: false },
    xaxis: { categories: this.routeRanking().map((item) => item.route), axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { show: false },
    colors: ['var(--color-chart-azure)'],
    series: [{ name: 'Completion', data: this.routeRanking().map((item) => item.completion) }],
  }));

  protected readonly walletMixChart = computed<ApexOptions>(() => ({
    chart: { type: 'donut', height: 280, toolbar: { show: false } },
    labels: ['Top up', 'Fare deduction', 'Refund'],
    series: [
      this._scope.transactions().filter((transaction) => transaction.type === 'TOP_UP').length,
      this._scope.transactions().filter((transaction) => transaction.type === 'FARE_DEDUCTION').length,
      this._scope.transactions().filter((transaction) => transaction.type === 'REFUND').length,
    ],
    legend: { position: 'bottom' },
    dataLabels: { enabled: false },
    colors: ['var(--color-chart-teal)', 'var(--color-chart-azure)', 'var(--color-chart-lime)'],
  }));
}
