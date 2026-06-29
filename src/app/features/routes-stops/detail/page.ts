import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RoutePathMap } from '@shared/components/route-map/route-path-map';
import { RouteStop } from '@shared/models/route-stop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeDollarSign, lucideChevronLeft, lucideMap, lucideRoute } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { rxResource } from '@angular/core/rxjs-interop';
import { RoutesService } from '../service/routes.service';
import { EMPTY, map } from 'rxjs';

@Component({
  selector: 'yugo-route-detail-page',
  imports: [RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports, RoutePathMap],
  providers: [provideIcons({ lucideBadgeDollarSign, lucideChevronLeft, lucideMap, lucideRoute })],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Routes & Stops</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">
                {{ routeResource.value()?.code ?? 'Route' }} details
              </h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">
                Full route record, current stop sequence, and the GeoJSON path used for map rendering.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            @if (routeResource.value()) {
              <span hlmBadge variant="outline">{{ routeResource.value()!.fareMode }}</span>
              <span hlmBadge variant="outline">NPR {{ routeResource.value()!.baseFare.toFixed(2) }}</span>
            }
            <a routerLink="/routes" hlmBtn variant="outline">
              <ng-icon name="lucideChevronLeft" />
              Back to routes
            </a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Base fare</p>
            <p class="text-4xl font-semibold tracking-tight">
              NPR {{ routeResource.value() ? routeResource.value()!.baseFare.toFixed(2) : '0.00' }}
            </p>
            <p class="text-muted-foreground text-sm">Returned by /api/v1/routes/:routeId</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Fare mode</p>
            <p class="text-4xl font-semibold tracking-tight">{{ routeResource.value()?.fareMode ?? 'UNKNOWN' }}</p>
            <p class="text-muted-foreground text-sm">Distance or flat pricing</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Stops</p>
            <p class="text-4xl font-semibold tracking-tight">{{ routeStops().length }}</p>
            <p class="text-muted-foreground text-sm">Route stop assignments</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Path points</p>
            <p class="text-4xl font-semibold tracking-tight">{{ pathPoints().length }}</p>
            <p class="text-muted-foreground text-sm">Leaflet polyline coordinates</p>
          </div>
        </section>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex items-center justify-between gap-3">
              <div>
                <h2 hlmCardTitle class="text-2xl font-semibold">Path</h2>
                <p hlmCardDescription>Leaflet view of the route geometry.</p>
              </div>
              @if (routeResource.isLoading()) {
                <hlm-spinner />
              }
            </div>
          </div>

          <div hlmCardContent class="p-4">
            <adm-route-path-map [path]="routeResource.value()?.path ?? null" [stops]="routeStops()" />
          </div>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex items-center justify-between gap-3">
              <div>
                <h2 hlmCardTitle class="text-2xl font-semibold">Route data</h2>
                <p hlmCardDescription>Combined route record and stop sequence from the API.</p>
              </div>
              @if (stopsResource.isLoading()) {
                <hlm-spinner />
              }
            </div>
          </div>

          <div hlmCardContent class="space-y-4">
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">Code</p>
              <p class="text-lg font-semibold">{{ routeResource.value()?.code ?? 'Unknown' }}</p>
              <p class="text-muted-foreground mt-2 text-sm">{{ routeResource.value()?.name ?? 'No route loaded yet' }}</p>
            </div>

            <div class="overflow-hidden rounded-lg border">
              <table class="min-w-full border-separate border-spacing-0">
                <thead>
                  <tr class="bg-muted/30 text-left text-sm">
                    <th class="border-b px-4 py-3 font-medium">Stop</th>
                    <th class="border-b px-4 py-3 font-medium">Sequence</th>
                    <th class="border-b px-4 py-3 font-medium">Distance</th>
                  </tr>
                </thead>
                <tbody>
                  @if (routeStops().length) {
                    @for (stop of routeStops(); track stop.stopId) {
                      <tr class="border-b last:border-b-0">
                        <td class="px-4 py-3 align-top">
                          <div class="flex flex-col gap-1">
                            <span class="font-medium">{{ stop.stopName }}</span>
                            <span class="text-muted-foreground text-xs">{{ stop.stopId }}</span>
                          </div>
                        </td>
                        <td class="px-4 py-3 align-top">{{ stop.sequence }}</td>
                        <td class="px-4 py-3 align-top">{{ stop.distanceFromStart.toFixed(1) }} km</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td class="px-4 py-6 text-center text-sm text-muted-foreground" colspan="3">
                          No stops were returned for this route.
                        </td>
                      </tr>
                    }
                  } @else if (stopsResource.isLoading()) {
                    <tr>
                      <td class="px-4 py-6 text-center text-sm text-muted-foreground" colspan="3">
                        Loading route stops...
                      </td>
                    </tr>
                  } @else {
                    <tr>
                      <td class="px-4 py-6 text-center text-sm text-muted-foreground" colspan="3">
                        No stops returned for this route.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export default class RouteDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _routesService = inject(RoutesService);

  protected readonly routeId = toSignal(this._route.paramMap.pipe(map((params) => params.get('routeId') ?? '')));

  protected readonly routeResource = rxResource({
    params: () => this.routeId(),
    stream: ({ params: routeId }) => (routeId ? this._routesService.getRoute(routeId) : EMPTY),
  });

  protected readonly stopsResource = rxResource({
    params: () => this.routeId(),
    stream: ({ params: routeId }) => (routeId ? this._routesService.getRouteStops(routeId) : EMPTY),
  });

  protected readonly stopCatalogResource = rxResource({
    stream: () => this._routesService.getStops({ page: 0, size: 500 }).pipe(map((response) => response.content)),
  });

  protected readonly routeStops = computed<RouteStop[]>(() => {
    const routeStops = this.stopsResource.value() ?? [];
    const stopCatalog = this.stopCatalogResource.value() ?? [];

    if (!stopCatalog.length) {
      return routeStops;
    }

    const stopMap = new Map(stopCatalog.map((stop) => [stop.stopId ?? stop.id ?? '', stop]));

    return routeStops.map((routeStop) => {
      if (routeStop.lat != null && routeStop.lon != null) {
        return routeStop;
      }

      const stop = stopMap.get(routeStop.stopId);
      if (!stop) {
        return routeStop;
      }

      return {
        ...routeStop,
        lat: stop.latitude,
        lon: stop.longitude,
      };
    });
  });

  protected readonly pathPoints = computed(() => this.parsePath(this.routeResource.value()?.path ?? null));

  private parsePath(raw: string | null): [number, number][] {
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as { type?: string; coordinates?: [number, number][] };
      if (parsed.type !== 'LineString' || !Array.isArray(parsed.coordinates)) {
        return [];
      }

      return parsed.coordinates.filter((entry) => Array.isArray(entry) && entry.length === 2) as [number, number][];
    } catch {
      return [];
    }
  }
}
