import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBus, lucideRefreshCw, lucideRoute } from '@ng-icons/lucide';
import { CompactPagination } from '@shared/components/compact-pagination/compact-pagination';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { catchError, of } from 'rxjs';
import { TripsService } from '../service/trips.service';

@Component({
  selector: 'yugo-passenger-trips-page',
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTableImports,
    TranslocoModule,
    CompactPagination,
  ],
  providers: [provideIcons({ lucideBus, lucideRoute, lucideRefreshCw })],
  template: `
    <div *transloco="let t; prefix: 'trips.passenger'" class="@container/main flex flex-1 flex-col gap-4">
      <header class="flex flex-col gap-3 border-b pb-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" hlmBtn variant="outline" size="sm" (click)="reload()">
            <ng-icon name="lucideRefreshCw" class="mr-1.5" size="14px" />
            {{ t('refresh') }}
          </button>
          <a routerLink="/dashboard" hlmBtn variant="outline" size="sm">{{ t('back') }}</a>
        </div>
      </header>

      <section hlmCard>
        <div hlmCardContent class="pt-2">
          @if (resource.isLoading()) {
            <div class="flex justify-center py-12"><hlm-spinner class="size-6" /></div>
          } @else if (trips().length === 0) {
            <div class="flex flex-col items-center gap-2 py-12 text-center">
              <ng-icon name="lucideBus" class="text-muted-foreground" size="28px" />
              <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
            </div>
          } @else {
            <table hlmTable class="w-full">
              <thead>
                <tr hlmTr>
                  <th hlmTh>{{ t('cols.status') }}</th>
                  <th hlmTh>{{ t('cols.device') }}</th>
                  <th hlmTh class="text-right">{{ t('cols.fare') }}</th>
                  <th hlmTh>{{ t('cols.started') }}</th>
                  <th hlmTh>{{ t('cols.completed') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (trip of trips(); track trip.tripId) {
                  <tr hlmTr class="hover:bg-muted/50 cursor-pointer" [routerLink]="['/trips', trip.tripId]">
                    <td hlmTd>
                      <span hlmBadge [variant]="trip.status === 'COMPLETED' ? 'default' : 'secondary'">{{
                        trip.status
                      }}</span>
                    </td>
                    <td hlmTd class="text-muted-foreground font-mono text-xs">{{ trip.deviceId || '—' }}</td>
                    <td hlmTd class="text-right font-medium tabular-nums">
                      {{ formatCurrency(trip.discountedFare) }}
                    </td>
                    <td hlmTd class="text-muted-foreground text-xs">{{ trip.startedAt | date: 'short' }}</td>
                    <td hlmTd class="text-muted-foreground text-xs">
                      {{ trip.completedAt ? (trip.completedAt | date: 'short') : '—' }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>

            <div class="mt-4 flex items-center justify-between">
              <span class="text-muted-foreground text-xs">{{ rangeLabel() }}</span>
              <adm-compact-pagination
                [currentPage]="page() + 1"
                [totalPages]="totalPages()"
                [canGoPrevious]="page() > 0"
                [canGoNext]="page() + 1 < totalPages()"
                (first)="page.set(0)"
                (previous)="page.set(page() - 1)"
                (next)="page.set(page() + 1)"
                (last)="page.set(totalPages() - 1)"
              />
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class PassengerTripsPage {
  private readonly _trips = inject(TripsService);

  protected readonly page = signal(0);
  protected readonly pageSize = 20;

  protected readonly resource = rxResource({
    params: () => ({ page: this.page(), size: this.pageSize, sort: 'startedAt,desc' }),
    stream: ({ params }) => this._trips.getMyTrips(params).pipe(catchError(() => of(null))),
  });

  protected readonly trips = computed(() => this.resource.value()?.content ?? []);
  protected readonly totalElements = computed(() => this.resource.value()?.totalElements ?? 0);
  protected readonly totalPages = computed(() => Math.max(1, this.resource.value()?.totalPages ?? 1));

  protected readonly rangeLabel = computed(() => {
    const total = this.totalElements();
    if (!total || !this.trips().length) {
      return '';
    }
    const start = this.page() * this.pageSize + 1;
    const end = start + this.trips().length - 1;
    return `${start}–${end} of ${total}`;
  });

  reload(): void {
    this.resource.reload();
  }

  formatCurrency(amount: number | null | undefined, currency = 'NPR'): string {
    const value = amount ?? 0;
    return `${currency} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
