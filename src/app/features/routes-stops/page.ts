import { Component, DestroyRef, TemplateRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMap,
  lucideMapPinned,
  lucidePencil,
  lucidePlus,
  lucidePower,
  lucidePowerOff,
  lucideRoute,
  lucideSave,
  lucideShield,
  lucideTrash2,
  lucideX,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';
import { ColumnDef, CellContext } from '@tanstack/angular-table';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { Route, RouteStop, RouteWithStops, Stop } from '@shared/models/route-stop';
import { AuthService } from '@core/auth/auth-service';
import { RouteForm } from './components/form/route-form';
import { StopForm } from './components/form/stop-form';
import { RoutesService } from './service/routes-service';
import { RouteMap } from '@shared/components/route-map/route-map';
import { EMPTY } from 'rxjs';

interface RouteRow {
  id: string;
  code: string;
  name: string;
  mode: string;
  fare: string;
  status: string;
  original: Route;
}

interface StopRow {
  id: string;
  code: string;
  name: string;
  class: string;
  radius: string;
  coordinates: string;
  original: Stop;
}

@Component({
  selector: 'yugo-routes-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTabsImports,
    DataTable,
    RouteMap,
  ],
  providers: [
    provideIcons({
      lucideMap,
      lucideMapPinned,
      lucidePencil,
      lucidePlus,
      lucidePower,
      lucidePowerOff,
      lucideRoute,
      lucideSave,
      lucideShield,
      lucideTrash2,
      lucideX,
    }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Routes & Stops</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">Route and stop operations</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">
                Manage routes, stops, and stop sequencing from one workspace. The Routes tab carries route policy and
                route-stop assignment; the Stops tab carries the registry.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ routes().length }} routes</span>
            <span hlmBadge variant="outline">{{ stops().length }} stops</span>
            @if (canManageRoutes()) {
              <button type="button" hlmBtn (click)="createRoute()">
                <ng-icon name="lucidePlus" />
                New route
              </button>
              <button type="button" hlmBtn variant="outline" (click)="createStop()">
                <ng-icon name="lucideMapPinned" />
                New stop
              </button>
            }
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Routes</p>
            <p class="text-4xl font-semibold tracking-tight">{{ routes().length }}</p>
            <p class="text-muted-foreground text-sm">Loaded from /api/v1/routes</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Active routes</p>
            <p class="text-4xl font-semibold tracking-tight">{{ activeRoutes().length }}</p>
            <p class="text-muted-foreground text-sm">Currently available for trips</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Stops</p>
            <p class="text-4xl font-semibold tracking-tight">{{ stops().length }}</p>
            <p class="text-muted-foreground text-sm">Loaded from /api/v1/stops</p>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardContent class="space-y-2 p-6">
            <p class="text-muted-foreground text-sm">Selected route stops</p>
            <p class="text-4xl font-semibold tracking-tight">{{ selectedRouteStops().length }}</p>
            <p class="text-muted-foreground text-sm">Managed through route-stop assignments</p>
          </div>
        </section>
      </div>

      <hlm-tabs class="space-y-6" [tab]="activeTab()" (tabActivated)="onTabChange($event)">
        <hlm-tabs-list>
          <button type="button" hlmTabsTrigger="routes">
            <ng-icon name="lucideRoute" />
            Routes
          </button>
          <button type="button" hlmTabsTrigger="stops">
            <ng-icon name="lucideMapPinned" />
            Stops
          </button>
        </hlm-tabs-list>

        <div hlmTabsContent="routes">
          @defer (when activeTab() === 'routes') {
            <div class="grid gap-6 xl:grid-cols-[1.6fr_minmax(0,1fr)]">
              <section hlmCard>
                <div hlmCardHeader class="border-b">
                  <div class="flex items-center justify-between gap-3">
                    <div>
                      <h2 hlmCardTitle class="text-2xl font-semibold">Routes</h2>
                      <p hlmCardDescription>Read and manage route records, activation, and fare mode settings.</p>
                    </div>
                    @if (routesResource.isLoading()) {
                      <hlm-spinner />
                    }
                  </div>
                </div>

                <div hlmCardContent class="p-0">
                  <adm-data-table
                    [columns]="routeColumns"
                    [data]="routeRows()"
                    [paginationState]="{ pageIndex: 0, pageSize: 5 }"
                    [pageSizeOptions]="[5, 10, 25]"
                    [enableColumnResizing]="true"
                  >
                    <ng-template #routeNameCell let-context>
                      <div class="flex flex-col gap-1">
                        <span class="font-medium">{{ context.row.original.name }}</span>
                        <span class="text-muted-foreground text-xs">ID {{ context.row.original.id }}</span>
                      </div>
                    </ng-template>

                    <ng-template #routeStatusCell let-context>
                      <span
                        hlmBadge
                        variant="outline"
                        [class.text-emerald-700]="context.row.original.status === 'ACTIVE'"
                        [class.text-amber-700]="context.row.original.status !== 'ACTIVE'"
                      >
                        {{ context.getValue() }}
                      </span>
                    </ng-template>

                    <ng-template #routeActionsCell let-context>
                      <div class="flex flex-wrap justify-end gap-2">
                        <a [routerLink]="['/routes', context.row.original.id]" hlmBtn size="sm" variant="outline">
                          <ng-icon name="lucideMap" />
                          Open
                        </a>
                        <button type="button" hlmBtn size="sm" variant="outline" (click)="selectRoute(context.row.original.id)">
                          <ng-icon name="lucideRoute" />
                          Stops
                        </button>
                        @if (canManageRoutes()) {
                          <button type="button" hlmBtn size="sm" variant="outline" (click)="editRoute(context.row.original.original)">
                            <ng-icon name="lucidePencil" />
                            Edit
                          </button>
                          <button type="button" hlmBtn size="sm" variant="outline" (click)="toggleRouteState(context.row.original.original)">
                            <ng-icon [name]="context.row.original.status === 'ACTIVE' ? 'lucidePowerOff' : 'lucidePower'" />
                            {{ context.row.original.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                          </button>
                        }
                      </div>
                    </ng-template>
                  </adm-data-table>
                </div>
              </section>

              <section hlmCard>
                <div hlmCardHeader class="border-b">
                  <div class="flex flex-col gap-2">
                    <h2 hlmCardTitle class="text-2xl font-semibold">Selected route</h2>
                    <p hlmCardDescription>Inspect route stops and maintain stop ordering on the live corridor.</p>
                  </div>
                </div>

                <div hlmCardContent class="space-y-4">
                  @if (selectedRouteResource.isLoading()) {
                    <div class="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                      <hlm-spinner />
                      Loading route details
                    </div>
                  } @else if (selectedRoute()) {
                    <div class="rounded-lg border p-4">
                      <div class="flex items-start justify-between gap-4">
                        <div class="space-y-1">
                          <p class="text-sm font-medium">{{ selectedRoute()!.route.code }}</p>
                          <p class="text-lg font-semibold">{{ selectedRoute()!.route.name }}</p>
                          <p class="text-muted-foreground text-sm">
                            {{ selectedRoute()!.route.fareMode }} fare, base NPR {{ selectedRoute()!.route.baseFare.toFixed(2) }}
                          </p>
                        </div>
                        <span hlmBadge variant="outline">{{ selectedRouteStops().length }} stops</span>
                      </div>
                    </div>

                    <adm-route-map [stops]="selectedRouteStops()" />

                    @if (canManageRoutes()) {
                      <div class="rounded-lg border p-4">
                        <div class="flex items-center justify-between gap-3">
                          <div>
                            <h3 class="font-semibold">Add stop to route</h3>
                            <p class="text-muted-foreground text-sm">Uses /api/v1/routes/routeId/stops.</p>
                          </div>
                        </div>

                        <div class="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_120px_140px_auto]">
                          <select #routeStopId class="h-10 rounded-md border bg-background px-3 text-sm">
                            <option value="">Select stop</option>
                            @for (stop of availableStops(); track stopIdFor(stop)) {
                              <option [value]="stopIdFor(stop)">{{ stop.name }}</option>
                            }
                          </select>
                          <input
                            #routeStopSequence
                            class="h-10 rounded-md border bg-background px-3 text-sm"
                            type="number"
                            [value]="nextRouteStopSequence()"
                            min="1"
                          />
                          <input
                            #routeStopDistance
                            class="h-10 rounded-md border bg-background px-3 text-sm"
                            type="number"
                            [value]="nextRouteStopDistance()"
                            min="0"
                            step="0.1"
                          />
                          <button
                            type="button"
                            hlmBtn
                            [disabled]="!routeStopId.value"
                            (click)="addStopToRoute(routeStopId.value, routeStopSequence.value, routeStopDistance.value)"
                          >
                            <ng-icon name="lucidePlus" />
                            Add
                          </button>
                        </div>
                      </div>
                    }

                    @if (editingRouteStop()) {
                      <div class="rounded-lg border border-primary/30 bg-primary/5 p-4">
                        <div class="flex items-start justify-between gap-3">
                          <div>
                            <h3 class="font-semibold">Update stop position</h3>
                            <p class="text-muted-foreground text-sm">Uses PATCH /api/v1/routes/routeId/stops/stopId.</p>
                          </div>
                          <button type="button" hlmBtn size="icon" variant="ghost" (click)="cancelEditRouteStop()">
                            <ng-icon name="lucideX" />
                          </button>
                        </div>

                        <div class="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_140px_auto]">
                          <div class="rounded-md border bg-background px-3 py-2 text-sm">
                            {{ editingRouteStop()!.stopName }}
                          </div>
                          <input
                            #editSequence
                            class="h-10 rounded-md border bg-background px-3 text-sm"
                            type="number"
                            [value]="editingRouteStop()!.sequence"
                            min="1"
                          />
                          <input
                            #editDistance
                            class="h-10 rounded-md border bg-background px-3 text-sm"
                            type="number"
                            [value]="editingRouteStop()!.distanceFromStart"
                            min="0"
                            step="0.1"
                          />
                          <button
                            type="button"
                            hlmBtn
                            (click)="saveRouteStopPosition(editSequence.value, editDistance.value)"
                          >
                            <ng-icon name="lucideSave" />
                            Save
                          </button>
                        </div>
                      </div>
                    }

                    <div class="overflow-hidden rounded-lg border">
                      <table class="min-w-full border-separate border-spacing-0">
                        <thead>
                          <tr class="bg-muted/30 text-left text-sm">
                            <th class="border-b px-4 py-3 font-medium">Stop</th>
                            <th class="border-b px-4 py-3 font-medium">Sequence</th>
                            <th class="border-b px-4 py-3 font-medium">Distance</th>
                            <th class="border-b px-4 py-3 font-medium">Location</th>
                            <th class="border-b px-4 py-3 font-medium text-right">Actions</th>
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
                              <td class="px-4 py-3 align-top">
                                <div class="flex justify-end gap-2">
                                  @if (canManageRoutes()) {
                                    <button type="button" hlmBtn size="sm" variant="outline" (click)="beginEditRouteStop(stop)">
                                      <ng-icon name="lucidePencil" />
                                      Edit
                                    </button>
                                    <button type="button" hlmBtn size="sm" variant="destructive" (click)="removeRouteStop(stop)">
                                      <ng-icon name="lucideTrash2" />
                                      Remove
                                    </button>
                                  }
                                </div>
                              </td>
                            </tr>
                          } @empty {
                            <tr>
                              <td class="px-4 py-6 text-center text-sm text-muted-foreground" colspan="5">
                                Select a route to see its stops.
                              </td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  } @else {
                    <div class="rounded-lg border border-dashed px-4 py-8 text-sm text-muted-foreground">
                      Select a route from the Routes table to inspect its stops.
                    </div>
                  }
                </div>
              </section>
            </div>
          } @placeholder {
            <section hlmCard>
              <div hlmCardContent class="flex items-center gap-3 p-6 text-sm text-muted-foreground">
                <hlm-spinner />
                Loading routes
              </div>
            </section>
          }
        </div>

        <div hlmTabsContent="stops">
          @defer (when activeTab() === 'stops') {
            <section hlmCard>
              <div hlmCardHeader class="border-b">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <h2 hlmCardTitle class="text-2xl font-semibold">Stops</h2>
                    <p hlmCardDescription>Maintain the stop registry exposed by /api/v1/stops.</p>
                  </div>
                  @if (stopsResource.isLoading()) {
                    <hlm-spinner />
                  }
                </div>
              </div>

              <div hlmCardContent class="p-0">
                <adm-data-table
                  [columns]="stopColumns"
                [data]="stopRows()"
                  [paginationState]="{ pageIndex: 0, pageSize: 5 }"
                  [pageSizeOptions]="[5, 10, 25]"
                  [enableColumnResizing]="true"
                >
                  <ng-template #stopClassCell let-context>
                    <span hlmBadge variant="outline" [class.text-primary]="context.getValue() === 'MAJOR'">
                      {{ context.getValue() }}
                    </span>
                  </ng-template>

                  <ng-template #stopActionsCell let-context>
                    <div class="flex flex-wrap justify-end gap-2">
                      @if (canManageRoutes()) {
                        <button type="button" hlmBtn size="sm" variant="outline" (click)="editStop(context.row.original.original)">
                          <ng-icon name="lucidePencil" />
                          Edit
                        </button>
                        <button type="button" hlmBtn size="sm" variant="destructive" (click)="deleteStop(context.row.original.original)">
                          <ng-icon name="lucideTrash2" />
                          Delete
                        </button>
                      }
                    </div>
                  </ng-template>
                </adm-data-table>
              </div>
            </section>
          } @placeholder {
            <section hlmCard>
              <div hlmCardContent class="flex items-center gap-3 p-6 text-sm text-muted-foreground">
                <hlm-spinner />
                Loading stops
              </div>
            </section>
          }
        </div>
      </hlm-tabs>
    </div>
  `,
})
export default class RoutesStopsPage {
  private readonly _routesService = inject(RoutesService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _authService = inject(AuthService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly canManageRoutes = this._authService.isSuperAdmin;
  protected readonly activeTab = signal<'routes' | 'stops'>('routes');
  protected readonly routesResource = rxResource({
    stream: () => this._routesService.getRoutes(),
  });
  protected readonly stopsResource = rxResource({
    stream: () => this._routesService.getStops(),
  });
  protected readonly selectedRouteId = signal<string | null>(null);
  protected readonly selectedRouteResource = rxResource({
    params: () => this.selectedRouteId(),
    stream: ({ params: routeId }) => (routeId ? this._routesService.getRouteWithStops(routeId) : EMPTY),
  });
  protected readonly editingRouteStop = signal<RouteStop | null>(null);

  protected readonly routeNameCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, RouteRow, string>>>('routeNameCell');
  protected readonly routeStatusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, RouteRow, string>>>('routeStatusCell');
  protected readonly routeActionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, RouteRow, unknown>>>('routeActionsCell');
  protected readonly stopClassCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, StopRow, string>>>('stopClassCell');
  protected readonly stopActionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, StopRow, unknown>>>('stopActionsCell');

  constructor() {
    effect(() => {
      const routes = this.routes();
      if (!this.selectedRouteId() && routes.length) {
        this.selectedRouteId.set(this.routeIdFor(routes[0]));
      }
    });
  }

  protected readonly routes = computed<Route[]>(() => this.routesResource.value() ?? []);
  protected readonly stops = computed<Stop[]>(() => this.stopsResource.value() ?? []);
  protected readonly selectedRoute = computed<RouteWithStops | null>(() => this.selectedRouteResource.value() ?? null);
  protected readonly selectedRouteStops = computed(() => this.selectedRoute()?.stops ?? []);
  protected readonly activeRoutes = computed(() => this.routes().filter((route) => route.isActive));
  protected readonly availableStops = computed(() => {
    const assignedStops = new Set(this.selectedRouteStops().map((stop) => stop.stopId));
    return this.stops().filter((stop) => !assignedStops.has(this.stopIdFor(stop)));
  });
  protected readonly nextRouteStopSequence = computed(() => {
    const stops = this.selectedRouteStops();
    return stops.length ? Math.max(...stops.map((stop) => stop.sequence)) + 1 : 1;
  });
  protected readonly nextRouteStopDistance = computed(() => {
    const stops = this.selectedRouteStops();
    return stops.length ? Math.max(...stops.map((stop) => stop.distanceFromStart)) + 1 : 0;
  });
  protected readonly routeRows = computed<RouteRow[]>(() =>
    this.routes().map((route) => ({
      id: this.routeIdFor(route),
      code: route.code,
      name: route.name,
      mode: route.fareMode,
      fare: route.fareMode === 'DISTANCE' ? `NPR ${route.farePerKm?.toFixed(2) ?? '0.00'} / km` : `NPR ${route.flatFare?.toFixed(2) ?? '0.00'} flat`,
      status: route.isActive ? 'ACTIVE' : 'INACTIVE',
      original: route,
    })),
  );
  protected readonly stopRows = computed<StopRow[]>(() =>
    this.stops().map((stop) => ({
      id: this.stopIdFor(stop),
      code: stop.code,
      name: stop.name,
      class: stop.stopClass ?? 'UNSPECIFIED',
      radius: `${stop.detectionRadius ?? 50} m`,
      coordinates: `${stop.latitude.toFixed(4)}, ${stop.longitude.toFixed(4)}`,
      original: stop,
    })),
  );
  protected readonly routeColumns: ColumnDef<DataTableFeatures, RouteRow>[] = [
    {
      id: 'code',
      accessorKey: 'code',
      header: 'Code',
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Name',
      cell: () => this.routeNameCell(),
    },
    {
      id: 'mode',
      accessorKey: 'mode',
      header: 'Mode',
    },
    {
      id: 'fare',
      accessorKey: 'fare',
      header: 'Fare',
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      cell: () => this.routeStatusCell(),
    },
    {
      id: 'actions',
      enableHiding: false,
      enableResizing: false,
      size: 220,
      cell: () => this.routeActionsCell(),
    },
  ];
  protected readonly stopColumns: ColumnDef<DataTableFeatures, StopRow>[] = [
    {
      id: 'code',
      accessorKey: 'code',
      header: 'Code',
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Name',
    },
    {
      id: 'class',
      accessorKey: 'class',
      header: 'Class',
      cell: () => this.stopClassCell(),
    },
    {
      id: 'radius',
      accessorKey: 'radius',
      header: 'Radius',
    },
    {
      id: 'coordinates',
      accessorKey: 'coordinates',
      header: 'Coordinates',
    },
    {
      id: 'actions',
      enableHiding: false,
      enableResizing: false,
      size: 180,
      cell: () => this.stopActionsCell(),
    },
  ];

  protected onTabChange(tab: string): void {
    this.activeTab.set(tab === 'stops' ? 'stops' : 'routes');
  }

  protected createRoute(): void {
    const dialogRef = this._dialogService.open(RouteForm, {
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  protected editRoute(route: Route): void {
    const dialogRef = this._dialogService.open(RouteForm, {
      context: { route: { ...route, id: this.routeIdFor(route) } },
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  protected createStop(): void {
    const dialogRef = this._dialogService.open(StopForm, {
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  protected editStop(stop: Stop): void {
    const dialogRef = this._dialogService.open(StopForm, {
      context: { stop: { ...stop, id: this.stopIdFor(stop) } },
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  protected selectRoute(routeId: string): void {
    this.activeTab.set('routes');
    this.selectedRouteId.set(routeId);
    this.editingRouteStop.set(null);
  }

  protected toggleRouteState(route: Route): void {
    const request$ =
      route.isActive
        ? this._routesService.deactivateRoute(this.routeIdFor(route))
        : this._routesService.activateRoute(this.routeIdFor(route));

    request$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe({
      next: () => {
        toast.success(route.isActive ? 'Route deactivated' : 'Route activated');
        this.refreshData();
      },
      error: () => {
        toast.error(route.isActive ? 'Unable to deactivate route' : 'Unable to activate route');
      },
    });
  }

  protected beginEditRouteStop(stop: RouteStop): void {
    this.editingRouteStop.set(stop);
  }

  protected cancelEditRouteStop(): void {
    this.editingRouteStop.set(null);
  }

  protected saveRouteStopPosition(sequenceValue: string, distanceValue: string): void {
    const selectedRoute = this.selectedRoute();
    const editingStop = this.editingRouteStop();
    if (!selectedRoute || !editingStop) {
      return;
    }

    this._routesService
      .updateRouteStop(this.routeIdFor(selectedRoute.route), editingStop.stopId, {
        sequence: Number(sequenceValue),
        distanceFromStart: Number(distanceValue),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success('Route stop updated');
          this.editingRouteStop.set(null);
          this.refreshData();
        },
        error: () => {
          toast.error('Unable to update route stop position');
        },
      });
  }

  protected addStopToRoute(stopId: string, sequenceValue: string, distanceValue: string): void {
    const selectedRoute = this.selectedRoute();
    if (!selectedRoute || !stopId) {
      return;
    }

    this._routesService
      .addRouteStop(this.routeIdFor(selectedRoute.route), {
        stopId,
        sequence: Number(sequenceValue),
        distanceFromStart: Number(distanceValue),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success('Stop added to route');
          this.refreshData();
        },
        error: () => {
          toast.error('Unable to add stop to route');
        },
      });
  }

  protected removeRouteStop(stop: RouteStop): void {
    const selectedRoute = this.selectedRoute();
    if (!selectedRoute || !window.confirm(`Remove ${stop.stopName} from this route?`)) {
      return;
    }

    this._routesService
      .removeRouteStop(this.routeIdFor(selectedRoute.route), stop.stopId)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success('Stop removed from route');
          this.refreshData();
        },
        error: () => {
          toast.error('Unable to remove route stop');
        },
      });
  }

  protected deleteStop(stop: Stop): void {
    if (!window.confirm(`Delete stop ${stop.name}?`)) {
      return;
    }

    this._routesService
      .deleteStop(this.stopIdFor(stop))
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success('Stop deleted');
          this.refreshData();
        },
        error: () => {
          toast.error('Unable to delete stop');
        },
      });
  }

  private refreshData(): void {
    this.routesResource.reload();
    this.stopsResource.reload();
    this.selectedRouteResource.reload();
  }

  private routeIdFor(route: Route): string {
    return route.id || (route as Route & { routeId?: string }).routeId || '';
  }

  protected stopIdFor(stop: Stop): string {
    return stop.id || (stop as Stop & { stopId?: string }).stopId || '';
  }
}
