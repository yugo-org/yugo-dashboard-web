import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucidePlay } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { FaresService } from '../service/fares-service';
import { RoutesService } from '../../routes-stops/service/routes.service';
import { FareResult, UserType, USER_TYPES } from '@shared/models/route-stop';
import { EMPTY, map } from 'rxjs';
import { DestroyRef } from '@angular/core';

@Component({
  selector: 'yugo-fares-detail-page',
  imports: [RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  providers: [
    provideIcons({
      lucideChevronLeft,
      lucidePlay,
    }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Fare management</p>
            <div>                <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">
                {{ routeWithStops()?.code ?? 'Route' }} — Fare calculator
              </h1>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            @if (routeWithStops()) {
              <span hlmBadge variant="outline">{{ routeWithStops()!.fareMode }}</span>
              <span hlmBadge variant="outline">NPR {{ routeWithStops()!.baseFare.toFixed(2) }}</span>
              <span hlmBadge variant="outline">{{ stops().length }} stops</span>
            }
            <a routerLink="/fares" hlmBtn variant="outline">
              <ng-icon name="lucideChevronLeft" />
              Back to routes
            </a>
          </div>
        </div>
      </section>

      @if (isLoading()) {
        <div class="flex items-center justify-center py-16">
          <hlm-spinner />
        </div>
      } @else if (routeWithStops()) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">Route</p>
              <p class="text-2xl font-semibold tracking-tight">{{ routeWithStops()!.code }}</p>
              <p class="text-muted-foreground text-sm">{{ routeWithStops()!.name }}</p>
            </div>
          </section>

          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">Base fare</p>
              <p class="text-4xl font-semibold tracking-tight">NPR {{ routeWithStops()!.baseFare.toFixed(2) }}</p>
              <p class="text-muted-foreground text-sm">{{ routeWithStops()!.fareMode === 'DISTANCE' ? 'Distance-based pricing' : 'Flat fare' }}</p>
            </div>
          </section>

          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">Rate</p>
              <p class="text-4xl font-semibold tracking-tight">
                @if (routeWithStops()!.fareMode === 'DISTANCE') {
                  NPR {{ (routeWithStops()!.farePerKm ?? 0).toFixed(2) }} / km
                } @else {
                  NPR {{ (routeWithStops()!.flatFare ?? 0).toFixed(2) }} flat
                }
              </p>
              <p class="text-muted-foreground text-sm">Per-kilometer or flat rate</p>
            </div>
          </section>

          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">Status</p>
              @if (routeWithStops()!.isActive == null) {
                <p class="text-4xl font-semibold tracking-tight">-</p>
                <p class="text-muted-foreground text-sm">Not provided by API</p>
              } @else {
                <p class="text-4xl font-semibold tracking-tight">{{ routeWithStops()!.isActive ? 'ACTIVE' : 'INACTIVE' }}</p>
                <p class="text-muted-foreground text-sm">{{ routeWithStops()!.isActive ? 'Route is live' : 'Route is disabled' }}</p>
              }
            </div>
          </section>
        </div>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <section hlmCard>
            <div hlmCardHeader class="border-b">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <h2 hlmCardTitle class="text-2xl font-semibold">Stops</h2>
                  <p hlmCardDescription>Stop ordering and distances along this route.</p>
                </div>
                <span hlmBadge variant="outline">{{ stops().length }} stops</span>
              </div>
            </div>

            <div hlmCardContent class="overflow-x-auto p-0">
              <table class="min-w-full border-separate border-spacing-0">
                <thead>
                  <tr class="bg-muted/30 text-left text-sm">
                    <th class="border-b px-4 py-3 font-medium">#</th>
                    <th class="border-b px-4 py-3 font-medium">Stop</th>
                    <th class="border-b px-4 py-3 font-medium">Distance</th>
                    <th class="border-b px-4 py-3 font-medium">Coordinates</th>
                  </tr>
                </thead>
                <tbody>
                  @for (stop of stops(); track stop.stopId) {
                    <tr class="border-b last:border-b-0">
                      <td class="px-4 py-3 align-top text-muted-foreground">{{ stop.sequence }}</td>
                      <td class="px-4 py-3 align-top">
                        <div class="flex flex-col gap-1">
                          <span class="font-medium">{{ stop.stopName }}</span>
                          <span class="text-muted-foreground text-xs">{{ stop.stopId }}</span>
                        </div>
                      </td>
                      <td class="px-4 py-3 align-top">{{ stop.distanceFromStart.toFixed(1) }} km</td>
                      <td class="px-4 py-3 align-top text-sm text-muted-foreground">
                        @if (stop.lat != null && stop.lon != null) {
                          {{ stop.lat.toFixed(4) }}, {{ stop.lon.toFixed(4) }}
                        } @else {
                          -
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td class="px-4 py-8 text-center text-sm text-muted-foreground" colspan="4">
                        No stops returned for this route.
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
                <p hlmCardDescription>Calls /api/v1/fares/calculate with boarding and alighting stops.</p>
              </div>
            </div>

            <div hlmCardContent class="space-y-4">
              <div class="grid gap-3">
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
                    @for (stop of stops(); track stop.stopId) {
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
                    @for (stop of stops(); track stop.stopId) {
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
                      <p class="text-3xl font-semibold tracking-tight">{{ currency() }} {{ fareResult()!.finalFare.toFixed(2) }}</p>
                    </div>
                    @if (fareResult()!.discountAmount > 0) {
                      <span hlmBadge variant="outline">-{{ currency() }} {{ fareResult()!.discountAmount.toFixed(2) }}</span>
                    }
                  </div>

                  <div class="mt-4 grid gap-3 sm:grid-cols-3">
                    <div class="rounded-md border p-3">
                      <p class="text-muted-foreground text-xs">Base fare</p>
                      <p class="font-semibold">{{ currency() }} {{ fareResult()!.baseFare.toFixed(2) }}</p>
                    </div>
                    <div class="rounded-md border p-3">
                      <p class="text-muted-foreground text-xs">Discount amount</p>
                      <p class="font-semibold">{{ currency() }} {{ fareResult()!.discountAmount.toFixed(2) }}</p>
                    </div>
                    <div class="rounded-md border p-3">
                      <p class="text-muted-foreground text-xs">Mode</p>
                      <p class="font-semibold">{{ routeWithStops()!.fareMode }}</p>
                    </div>
                  </div>
                </div>
              } @else {
                <div class="rounded-lg border border-dashed px-4 py-8 text-sm text-muted-foreground">
                  Select a from stop and to stop then click Calculate to preview the fare.
                </div>
              }
            </div>
          </section>
        </div>
      } @else {
        <section hlmCard>
          <div hlmCardContent class="flex items-center justify-center py-16">
            <p class="text-muted-foreground text-sm">Route not found.</p>
          </div>
        </section>
      }
    </div>
  `,
})
export default class FaresDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _routesService = inject(RoutesService);
  private readonly _faresService = inject(FaresService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly userTypes = USER_TYPES;
  protected readonly routeId = toSignal(this._route.paramMap.pipe(map((params) => params.get('routeId') ?? '')));

  protected readonly routeResource = rxResource({
    params: () => this.routeId(),
    stream: ({ params: id }) => (id ? this._routesService.getRoute(id) : EMPTY),
  });

  protected readonly stopsResource = rxResource({
    params: () => this.routeId(),
    stream: ({ params: id }) => (id ? this._routesService.getRouteStops(id) : EMPTY),
  });

  protected readonly selectedUserType = signal<UserType>('REGULAR');
  protected readonly fromStopId = signal<string>('');
  protected readonly toStopId = signal<string>('');
  protected readonly fareResult = signal<FareResult | null>(null);
  protected readonly fareError = signal<string | null>(null);
  protected readonly isCalculating = signal(false);

  protected readonly currency = computed(() => this.fareResult()?.currency || 'NPR');

  protected readonly isLoading = computed(() => this.routeResource.isLoading() || this.stopsResource.isLoading());
  protected readonly routeWithStops = computed(() => this.routeResource.value() ?? null);
  protected readonly stops = computed(() => this.stopsResource.value() ?? []);

  constructor() {
    effect(() => {
      const stops = this.stops();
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

      // Auto-calculate fare when stops are loaded and defaults are set
      if (this.canCalculate()) {
        queueMicrotask(() => this.calculateFare(true));
      }
    });
  }

  protected canCalculate(): boolean {
    return !!this.routeId() && !!this.fromStopId() && !!this.toStopId() && this.fromStopId() !== this.toStopId();
  }

  protected calculateFare(isAuto = false): void {
    if (!this.canCalculate() || this.isCalculating()) {
      return;
    }

    const routeId = this.routeId();
    if (!routeId) return;

    this.isCalculating.set(true);
    this.fareError.set(null);

    this._faresService
      .calculateFare({
        routeId,
        fromStopId: this.fromStopId(),
        toStopId: this.toStopId(),
        userType: this.selectedUserType(),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (result) => {
          this.fareResult.set(result);
          this.isCalculating.set(false);
          if (!isAuto) {
            toast.success('Fare calculated');
          }
        },
        error: () => {
          this.isCalculating.set(false);
          this.fareError.set('Unable to calculate fare for the selected stops.');
        },
      });
  }
}
