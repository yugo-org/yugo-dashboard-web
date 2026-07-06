import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { StopsService } from '@core/services/stops.service';
import { WalletsService } from '@core/services/wallets.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpFromLine, lucideBus, lucideLocateFixed, lucideMapPin, lucideMapPinned, lucideRoute, lucideWallet } from '@ng-icons/lucide';
import { Stop } from '@shared/models/route-stop';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { catchError, of } from 'rxjs';
import { TripsService } from '../trips/service/trips.service';

@Component({
  selector: 'yugo-passenger-dashboard',
  imports: [DatePipe, RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports],
  providers: [
    provideIcons({
      lucideWallet,
      lucideArrowUpFromLine,
      lucideRoute,
      lucideBus,
      lucideMapPinned,
      lucideMapPin,
      lucideLocateFixed,
    }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <header class="border-b pb-4">
        <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">Welcome</p>
        <h1 class="text-2xl font-semibold tracking-tight">{{ greeting() }}</h1>
      </header>

      <!-- Nearest stop -->
      <section hlmCard>
        <div hlmCardContent class="flex flex-wrap items-center gap-3 py-4">
          <div class="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
            <ng-icon name="lucideMapPin" size="20px" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-muted-foreground text-[11px] font-bold tracking-[0.12em] uppercase">Your nearest stop</p>
            @if (nearestLoading()) {
              <div class="bg-muted mt-1 h-5 w-40 animate-pulse rounded"></div>
            } @else if (nearestStop(); as stop) {
              <p class="truncate text-sm font-semibold">
                {{ stop.name }}
                <span class="text-muted-foreground font-normal">· {{ stop.code }}</span>
              </p>
            } @else {
              <p class="text-muted-foreground text-sm">{{ nearestError() || 'Allow location to see the closest stop.' }}</p>
            }
          </div>
          <div class="flex gap-2">
            <button hlmBtn size="sm" variant="outline" (click)="locateNearest()" [disabled]="nearestLoading()">
              <ng-icon name="lucideLocateFixed" class="mr-1.5" size="14px" />
              {{ nearestStop() ? 'Refresh' : 'Locate me' }}
            </button>
            <a routerLink="/journey-planner" hlmBtn size="sm">
              <ng-icon name="lucideRoute" class="mr-1.5" size="14px" />
              Plan a journey
            </a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @2xl/main:grid-cols-3">
        <!-- Balance card -->
        <section hlmCard class="@2xl/main:col-span-1">
          <div hlmCardHeader class="flex flex-row items-center gap-2 border-b">
            <ng-icon name="lucideWallet" size="18px" />
            <h2 hlmCardTitle class="text-sm font-medium">Wallet balance</h2>
          </div>
          <div hlmCardContent class="pt-4">
            @if (balanceResource.isLoading()) {
              <div class="bg-muted h-9 w-32 animate-pulse rounded"></div>
            } @else if (balanceResource.value(); as bal) {
              <div class="text-3xl font-bold tracking-tight tabular-nums">
                {{ formatCurrency(bal.balance, bal.currency) }}
              </div>
            } @else {
              <div class="text-muted-foreground/60 text-3xl font-bold tracking-tight tabular-nums">
                {{ formatCurrency(0) }}
              </div>
              <p class="text-muted-foreground mt-1 text-xs">Wallet not active yet. Top up to get started.</p>
            }
            <a routerLink="/wallets" hlmBtn size="sm" class="mt-4">
              <ng-icon name="lucideArrowUpFromLine" class="mr-1.5" size="14px" />
              Top up
            </a>
          </div>
        </section>

        <!-- Quick actions -->
        <section hlmCard class="@2xl/main:col-span-2">
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-sm font-medium">Quick actions</h2>
          </div>
          <div hlmCardContent class="grid grid-cols-1 gap-3 pt-4 @xl/main:grid-cols-3">
            <a routerLink="/journey-planner" hlmBtn variant="outline" class="h-auto flex-col items-start gap-1 py-3">
              <ng-icon name="lucideRoute" size="18px" />
              <span class="font-medium">Plan a journey</span>
            </a>
            <a routerLink="/trips" hlmBtn variant="outline" class="h-auto flex-col items-start gap-1 py-3">
              <ng-icon name="lucideBus" size="18px" />
              <span class="font-medium">My trips</span>
            </a>
            <a routerLink="/routes" hlmBtn variant="outline" class="h-auto flex-col items-start gap-1 py-3">
              <ng-icon name="lucideRoute" size="18px" />
              <span class="font-medium">Routes & stops</span>
            </a>
            <a routerLink="/tracking" hlmBtn variant="outline" class="h-auto flex-col items-start gap-1 py-3">
              <ng-icon name="lucideMapPinned" size="18px" />
              <span class="font-medium">Live buses</span>
            </a>
          </div>
        </section>
      </div>

      <!-- Recent trips -->
      <section hlmCard>
        <div hlmCardHeader class="flex flex-row items-center justify-between border-b">
          <h2 hlmCardTitle class="text-sm font-medium">Recent trips</h2>
          <a routerLink="/trips" hlmBtn variant="ghost" size="sm">View all</a>
        </div>
        <div hlmCardContent class="pt-4">
          @if (tripsResource.isLoading()) {
            <div class="space-y-2">
              @for (_ of [1, 2, 3]; track $index) {
                <div class="bg-muted h-8 w-full animate-pulse rounded"></div>
              }
            </div>
          } @else if (recentTrips().length === 0) {
            <p class="text-muted-foreground py-6 text-center text-sm">No trips yet. Plan your first journey!</p>
          } @else {
            <ul class="divide-y">
              @for (trip of recentTrips(); track trip.tripId) {
                <li class="flex items-center justify-between py-2.5">
                  <div class="flex items-center gap-3">
                    <span hlmBadge [variant]="trip.status === 'COMPLETED' ? 'default' : 'secondary'">{{ trip.status }}</span>
                    <span class="text-muted-foreground text-xs">{{ trip.startedAt | date: 'short' }}</span>
                  </div>
                  <span class="text-sm font-medium tabular-nums">{{ formatCurrency(trip.discountedFare) }}</span>
                </li>
              }
            </ul>
          }
        </div>
      </section>
    </div>
  `,
})
export default class PassengerDashboard {
  private readonly _wallets = inject(WalletsService);
  private readonly _trips = inject(TripsService);
  private readonly _auth = inject(AuthService);
  private readonly _stops = inject(StopsService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly nearestStop = signal<Stop | null>(null);
  protected readonly nearestLoading = signal(false);
  protected readonly nearestError = signal('');

  constructor() {
    // Opportunistically show the nearest stop; silent if the user hasn't granted location yet.
    if (navigator.geolocation) this.locateNearest(true);
  }

  protected locateNearest(silent = false): void {
    if (!navigator.geolocation) {
      this.nearestError.set('Location not supported.');
      return;
    }
    this.nearestLoading.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this._stops
          .getNearestStop(pos.coords.latitude, pos.coords.longitude)
          .pipe(takeUntilDestroyed(this._destroyRef))
          .subscribe({
            next: (stop) => {
              this.nearestStop.set(stop);
              this.nearestError.set('');
              this.nearestLoading.set(false);
            },
            error: () => {
              this.nearestError.set('No stop found nearby.');
              this.nearestLoading.set(false);
            },
          });
      },
      () => {
        this.nearestLoading.set(false);
        if (!silent) this.nearestError.set('Location access denied.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }

  protected readonly greeting = computed(() => {
    const name = this._auth.currentUser()?.fullName;
    return name ? `Hi, ${name}` : 'Welcome back';
  });

  protected readonly balanceResource = rxResource({
    stream: () => this._wallets.getBalance().pipe(catchError(() => of(null))),
  });

  protected readonly tripsResource = rxResource({
    stream: () => this._trips.getMyTrips({ page: 0, size: 5, sort: 'startedAt,desc' }).pipe(catchError(() => of(null))),
  });

  protected readonly recentTrips = computed(() => this.tripsResource.value()?.content ?? []);

  formatCurrency(amount: number | null | undefined, currency = 'NPR'): string {
    const value = amount ?? 0;
    return `${currency} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
