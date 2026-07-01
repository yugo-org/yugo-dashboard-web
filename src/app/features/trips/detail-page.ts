import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideBus, lucideMapPin, lucideRoute, lucideWallet } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { EMPTY } from 'rxjs';
import { TripsService } from './service/trips.service';

@Component({
  selector: 'yugo-trip-detail-page',
  imports: [DatePipe, RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  providers: [provideIcons({ lucideArrowLeft, lucideBus, lucideMapPin, lucideRoute, lucideWallet })],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <header class="flex flex-col gap-4 border-b pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div class="space-y-2">
          <a routerLink="/trips" hlmBtn variant="ghost" size="sm" class="-ml-2">
            <ng-icon name="lucideArrowLeft" />
            Back to trips
          </a>
          <div>
            <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">Trip detail</p>
            <h1 class="text-2xl font-semibold tracking-tight">{{ tripResource.value()?.tripId ?? 'Loading trip' }}</h1>
          </div>
        </div>
        @if (tripResource.value(); as trip) {
          <div class="flex flex-wrap items-center gap-2">
            <span hlmBadge variant="outline">{{ trip.status }}</span>
            <span hlmBadge variant="outline">{{ trip.currency ?? 'NPR' }}</span>
          </div>
        }
      </header>

      @if (tripResource.isLoading()) {
        <div class="text-muted-foreground flex items-center gap-3 rounded-lg border p-6 text-sm">
          <hlm-spinner />
          Loading trip detail...
        </div>
      } @else if (tripResource.value(); as trip) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-5">
              <div class="text-muted-foreground flex items-center gap-2">
                <ng-icon name="lucideWallet" />
                <span class="text-sm">Discounted fare</span>
              </div>
              <p class="text-2xl font-semibold">{{ formatMoney(trip.discountedFare, trip.currency) }}</p>
              <p class="text-muted-foreground text-xs">Base {{ formatMoney(trip.baseFare, trip.currency) }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-5">
              <div class="text-muted-foreground flex items-center gap-2">
                <ng-icon name="lucideRoute" />
                <span class="text-sm">Route</span>
              </div>
              <p class="text-lg font-semibold">{{ trip.routeCode || '-' }}</p>
              <p class="text-muted-foreground text-xs">{{ trip.routeName || trip.routeId || 'No route returned' }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-5">
              <div class="text-muted-foreground flex items-center gap-2">
                <ng-icon name="lucideBus" />
                <span class="text-sm">Vehicle</span>
              </div>
              <p class="font-mono text-sm font-semibold">{{ trip.vehicleId || trip.deviceId || '-' }}</p>
              <p class="text-muted-foreground text-xs">Device {{ trip.deviceId || '-' }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-5">
              <p class="text-muted-foreground text-sm">Fare mode</p>
              <p class="text-lg font-semibold">{{ trip.fareMode || '-' }}</p>
              <p class="text-muted-foreground text-xs">User {{ trip.userId }}</p>
            </div>
          </section>
        </div>

        <div class="grid gap-6 xl:grid-cols-2">
          <section hlmCard>
            <div hlmCardHeader class="border-b">
              <h2 hlmCardTitle>Timeline</h2>
            </div>
            <div hlmCardContent class="grid gap-4 sm:grid-cols-2">
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium tracking-[0.16em] uppercase">Started</p>
                <p class="mt-2 font-semibold">{{ trip.startedAt | date: 'medium' }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium tracking-[0.16em] uppercase">Completed</p>
                <p class="mt-2 font-semibold">{{ trip.completedAt ? (trip.completedAt | date: 'medium') : '-' }}</p>
              </div>
            </div>
          </section>

          <section hlmCard>
            <div hlmCardHeader class="border-b">
              <h2 hlmCardTitle>Stops</h2>
            </div>
            <div hlmCardContent class="grid gap-4 sm:grid-cols-2">
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-2">
                  <ng-icon name="lucideMapPin" />
                  <span class="text-xs font-medium tracking-[0.16em] uppercase">Start stop</span>
                </div>
                <p class="mt-2 font-semibold">{{ trip.startStop?.name ?? '-' }}</p>
                <p class="text-muted-foreground mt-1 text-xs">{{ coordinateText(trip.startStop) }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <div class="text-muted-foreground flex items-center gap-2">
                  <ng-icon name="lucideMapPin" />
                  <span class="text-xs font-medium tracking-[0.16em] uppercase">End stop</span>
                </div>
                <p class="mt-2 font-semibold">{{ trip.endStop?.name ?? '-' }}</p>
                <p class="text-muted-foreground mt-1 text-xs">{{ coordinateText(trip.endStop) }}</p>
              </div>
            </div>
          </section>
        </div>
      } @else {
        <p class="text-destructive rounded-lg border p-6 text-sm">Trip not found or unavailable.</p>
      }
    </div>
  `,
})
export default class TripDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _tripsService = inject(TripsService);

  protected readonly tripId = computed(() => this._route.snapshot.paramMap.get('tripId') ?? '');
  protected readonly tripResource = rxResource({
    params: () => this.tripId(),
    stream: ({ params }) => (params ? this._tripsService.getTripDetail(params) : EMPTY),
  });

  protected formatMoney(value: number | null | undefined, currency: string | null | undefined = 'NPR'): string {
    return `${currency ?? 'NPR'} ${Number(value ?? 0).toFixed(2)}`;
  }

  protected coordinateText(stop: { latitude: number; longitude: number } | null | undefined): string {
    if (!stop) return '-';
    return `${stop.latitude.toFixed(5)}, ${stop.longitude.toFixed(5)}`;
  }
}
