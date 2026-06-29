import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeDollarSign, lucideMap, lucidePlay, lucideTickets, lucideWallet } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { FaresService } from './service/fares-service';
import { RoutesService } from '../routes-stops/service/routes-service';
import { FareResult, Route, RouteWithStops, UserType, USER_TYPES } from '@shared/models/route-stop';
import { EMPTY } from 'rxjs';
import { DestroyRef } from '@angular/core';

@Component({
  selector: 'yugo-fares-page',
  imports: [NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  providers: [
    provideIcons({
      lucideBadgeDollarSign,
      lucideMap,
      lucidePlay,
      lucideTickets,
      lucideWallet,
    }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Fare management</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">Fare calculation</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">
                Use the public fare calculator against the live route and stop catalog. Route fare policy still lives on
                the route record itself.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ routes().length }} routes</span>
            <span hlmBadge variant="outline">{{ selectedRouteStops().length }} stops on selected route</span>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Average fare per km</p>
            <p class="text-4xl font-semibold tracking-tight">NPR {{ averageFare() }}</p>
            <p class="text-muted-foreground text-sm">Derived from /api/v1/routes</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Highest rate</p>
            <p class="text-4xl font-semibold tracking-tight">NPR {{ highestFare() }}</p>
            <p class="text-muted-foreground text-sm">Current max per-kilometer rate</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Fare modes</p>
            <p class="text-4xl font-semibold tracking-tight">{{ fareModes() }}</p>
            <p class="text-muted-foreground text-sm">Distance and flat pricing supported</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Calculation status</p>
            <p class="text-4xl font-semibold tracking-tight">{{ fareResult() ? 'Ready' : 'Idle' }}</p>
            <p class="text-muted-foreground text-sm">Public /api/v1/fares/calculate response</p>
          </div>
        </section>
      </div>

      <div class="grid gap-6 xl:grid-cols-[1fr_minmax(0,0.9fr)]">
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 hlmCardTitle class="text-2xl font-semibold">Route fare table</h2>
                <p hlmCardDescription>Read the route policy that feeds trip-end fare calculation.</p>
              </div>
              @if (routesResource.isLoading()) {
                <hlm-spinner />
              }
            </div>
          </div>

          <div hlmCardContent class="overflow-x-auto p-0">
            <table class="min-w-full border-separate border-spacing-0">
              <thead>
                <tr class="bg-muted/30 text-left text-sm">
                  <th class="border-b px-4 py-3 font-medium">Code</th>
                  <th class="border-b px-4 py-3 font-medium">Name</th>
                  <th class="border-b px-4 py-3 font-medium">Mode</th>
                  <th class="border-b px-4 py-3 font-medium">Base fare</th>
                  <th class="border-b px-4 py-3 font-medium">Rate</th>
                  <th class="border-b px-4 py-3 font-medium">Status</th>
                  <th class="border-b px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (route of routes(); track route.id) {
                  <tr class="border-b last:border-b-0">
                    <td class="px-4 py-3 align-top font-medium">{{ route.code }}</td>
                    <td class="px-4 py-3 align-top">
                      <div class="flex flex-col gap-1">
                        <span class="font-medium">{{ route.name }}</span>
                        <span class="text-muted-foreground text-xs">ID {{ route.id }}</span>
                      </div>
                    </td>
                    <td class="px-4 py-3 align-top">{{ route.fareMode }}</td>
                    <td class="px-4 py-3 align-top">NPR {{ route.baseFare.toFixed(2) }}</td>
                    <td class="px-4 py-3 align-top">
                      @if (route.fareMode === 'DISTANCE') {
                        NPR {{ (route.farePerKm ?? 0).toFixed(2) }} / km
                      } @else {
                        NPR {{ (route.flatFare ?? 0).toFixed(2) }} flat
                      }
                    </td>
                    <td class="px-4 py-3 align-top">
                      <span
                        hlmBadge
                        variant="outline"
                        [class.text-emerald-700]="route.isActive"
                        [class.text-amber-700]="!route.isActive"
                      >
                        {{ route.isActive ? 'ACTIVE' : 'INACTIVE' }}
                      </span>
                    </td>
                    <td class="px-4 py-3 align-top text-right">
                      <button type="button" hlmBtn size="sm" variant="outline" (click)="selectRoute(route)">
                        <ng-icon name="lucideMap" />
                        Use
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td class="px-4 py-8 text-center text-sm text-muted-foreground" colspan="7">
                      No routes returned by the API.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex flex-col gap-2">
              <h2 hlmCardTitle class="text-2xl font-semibold">Fare calculator</h2>
              <p hlmCardDescription>Calls /api/v1/fares/calculate with a route, boarding stop, and alighting stop.</p>
            </div>
          </div>

          <div hlmCardContent class="space-y-4">
            <div class="grid gap-3">
              <label class="space-y-1">
                <span class="text-sm font-medium">Route</span>
                <select
                  class="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  [value]="selectedRouteId() ?? ''"
                  (change)="selectRouteById(($any($event.target).value))"
                >
                  <option value="">Select route</option>
                  @for (route of routes(); track route.id) {
                    <option [value]="route.id">{{ route.code }} - {{ route.name }}</option>
                  }
                </select>
              </label>

              <label class="space-y-1">
                <span class="text-sm font-medium">User type</span>
                <select
                  class="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  [value]="selectedUserType()"
                  (change)="selectedUserType.set(($any($event.target).value))"
                >
                  @for (type of userTypes; track type) {
                    <option [value]="type">{{ type }}</option>
                  }
                </select>
              </label>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <label class="space-y-1">
                <span class="text-sm font-medium">From stop</span>
                <select
                  class="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  [value]="fromStopId()"
                  (change)="fromStopId.set(($any($event.target).value))"
                >
                  <option value="">Select stop</option>
                  @for (stop of selectedRouteStops(); track stop.stopId) {
                    <option [value]="stop.stopId">{{ stop.stopName }}</option>
                  }
                </select>
              </label>

              <label class="space-y-1">
                <span class="text-sm font-medium">To stop</span>
                <select
                  class="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  [value]="toStopId()"
                  (change)="toStopId.set(($any($event.target).value))"
                >
                  <option value="">Select stop</option>
                  @for (stop of selectedRouteStops(); track stop.stopId) {
                    <option [value]="stop.stopId">{{ stop.stopName }}</option>
                  }
                </select>
              </label>
            </div>

            <button
              type="button"
              hlmBtn
              class="w-full"
              [disabled]="!canCalculate() || isCalculating()"
              (click)="calculateFare()"
            >
              @if (isCalculating()) {
                <hlm-spinner />
              } @else {
                <ng-icon name="lucidePlay" />
              }
              Calculate fare
            </button>

            @if (fareError()) {
              <div class="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {{ fareError() }}
              </div>
            }

            @if (fareResult()) {
              <div class="rounded-lg border p-4">
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <p class="text-muted-foreground text-sm">Final fare</p>
                    <p class="text-3xl font-semibold tracking-tight">{{ fareResult()!.currency }} {{ fareResult()!.finalFare.toFixed(2) }}</p>
                  </div>
                  <span hlmBadge variant="outline">{{ fareResult()!.discountPercent }}% discount</span>
                </div>

                <div class="mt-4 grid gap-3 sm:grid-cols-3">
                  <div class="rounded-md border p-3">
                    <p class="text-muted-foreground text-xs">Base fare</p>
                    <p class="font-semibold">{{ fareResult()!.currency }} {{ fareResult()!.baseFare.toFixed(2) }}</p>
                  </div>
                  <div class="rounded-md border p-3">
                    <p class="text-muted-foreground text-xs">Discount amount</p>
                    <p class="font-semibold">{{ fareResult()!.currency }} {{ fareResult()!.discountAmount.toFixed(2) }}</p>
                  </div>
                  <div class="rounded-md border p-3">
                    <p class="text-muted-foreground text-xs">Mode</p>
                    <p class="font-semibold">{{ selectedRoute()?.route?.fareMode ?? 'UNKNOWN' }}</p>
                  </div>
                </div>
              </div>
            } @else {
              <div class="rounded-lg border border-dashed px-4 py-8 text-sm text-muted-foreground">
                Select a route and two stops to preview the fare returned by the API.
              </div>
            }
          </div>
        </section>
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">Selected route stops</h2>
              <p hlmCardDescription>Stop ordering and coordinates used by the trip service.</p>
            </div>
            @if (selectedRouteResource.isLoading()) {
              <hlm-spinner />
            }
          </div>
        </div>

        <div hlmCardContent class="overflow-x-auto p-0">
          <table class="min-w-full border-separate border-spacing-0">
            <thead>
              <tr class="bg-muted/30 text-left text-sm">
                <th class="border-b px-4 py-3 font-medium">Stop</th>
                <th class="border-b px-4 py-3 font-medium">Sequence</th>
                <th class="border-b px-4 py-3 font-medium">Distance</th>
                <th class="border-b px-4 py-3 font-medium">Coordinates</th>
              </tr>
            </thead>
            <tbody>
              @for (stop of selectedRouteStops(); track stop.stopId) {
                <tr class="border-b last:border-b-0">
                  <td class="px-4 py-3 align-top">
                    <div class="flex flex-col gap-1">
                      <span class="font-medium">{{ stop.stopName }}</span>
                      <span class="text-muted-foreground text-xs">{{ stop.stopId }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 align-top">{{ stop.sequence }}</td>
                  <td class="px-4 py-3 align-top">{{ stop.distanceFromStart.toFixed(1) }} km</td>
                  <td class="px-4 py-3 align-top text-sm text-muted-foreground">
                    {{ stop.lat.toFixed(4) }}, {{ stop.lon.toFixed(4) }}
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td class="px-4 py-8 text-center text-sm text-muted-foreground" colspan="4">
                    Select a route to inspect its stops.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
})
export default class FaresPage {
  private readonly _routesService = inject(RoutesService);
  private readonly _faresService = inject(FaresService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly userTypes = USER_TYPES;
  protected readonly selectedRouteId = signal<string | null>(null);
  protected readonly selectedUserType = signal<UserType>('REGULAR');
  protected readonly fromStopId = signal<string>('');
  protected readonly toStopId = signal<string>('');
  protected readonly fareResult = signal<FareResult | null>(null);
  protected readonly fareError = signal<string | null>(null);
  protected readonly isCalculating = signal(false);

  protected readonly routesResource = rxResource({
    stream: () => this._routesService.getRoutes(),
  });
  protected readonly selectedRouteResource = rxResource({
    params: () => this.selectedRouteId(),
    stream: ({ params: routeId }) => (routeId ? this._routesService.getRouteWithStops(routeId) : EMPTY),
  });

  constructor() {
    effect(() => {
      const routes = this.routes();
      if (!this.selectedRouteId() && routes.length) {
        this.selectedRouteId.set(routes[0].id);
      }
    });

    effect(() => {
      const stops = this.selectedRouteStops();
      if (!stops.length) {
        this.fromStopId.set('');
        this.toStopId.set('');
        this.fareResult.set(null);
        return;
      }

      if (!stops.some((stop) => stop.stopId === this.fromStopId())) {
        this.fromStopId.set(stops[0].stopId);
      }

      const defaultToStop = stops[1]?.stopId ?? stops[0].stopId;
      if (!stops.some((stop) => stop.stopId === this.toStopId()) || this.toStopId() === this.fromStopId()) {
        this.toStopId.set(defaultToStop);
      }
    });
  }

  protected readonly routes = computed(() => this.routesResource.value() ?? []);
  protected readonly selectedRoute = computed<RouteWithStops | null>(() => this.selectedRouteResource.value() ?? null);
  protected readonly selectedRouteStops = computed(() => this.selectedRoute()?.stops ?? []);
  protected readonly averageFare = computed(() => {
    const routes = this.routes();
    return routes.length ? (routes.reduce((sum, route) => sum + (route.farePerKm ?? 0), 0) / routes.length).toFixed(2) : '0.00';
  });
  protected readonly highestFare = computed(() => {
    const fares = this.routes().map((route) => route.farePerKm ?? route.flatFare ?? 0);
    return fares.length ? Math.max(...fares).toFixed(2) : '0.00';
  });
  protected readonly fareModes = computed(() => {
    const modes = new Set(this.routes().map((route) => route.fareMode));
    return modes.size ? Array.from(modes).join(', ') : 'N/A';
  });

  protected selectRoute(route: Route): void {
    this.selectedRouteId.set(route.id);
    this.fareResult.set(null);
    this.fareError.set(null);
  }

  protected selectRouteById(routeId: string): void {
    this.selectedRouteId.set(routeId || null);
    this.fareResult.set(null);
    this.fareError.set(null);
  }

  protected canCalculate(): boolean {
    return !!this.selectedRouteId() && !!this.fromStopId() && !!this.toStopId() && this.fromStopId() !== this.toStopId();
  }

  protected calculateFare(): void {
    if (!this.canCalculate() || !this.selectedRouteId()) {
      return;
    }

    this.isCalculating.set(true);
    this.fareError.set(null);

    this._faresService
      .calculateFare({
        routeId: this.selectedRouteId()!,
        fromStopId: this.fromStopId(),
        toStopId: this.toStopId(),
        userType: this.selectedUserType(),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (result) => {
          this.fareResult.set(result);
          this.isCalculating.set(false);
          toast.success('Fare calculated');
        },
        error: () => {
          this.isCalculating.set(false);
          this.fareError.set('Unable to calculate fare for the selected stops.');
        },
      });
  }
}
