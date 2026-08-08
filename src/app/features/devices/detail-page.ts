import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ErrorState } from '@shared/components/error-state/error-state';
import { VehiclesService } from '../fleet/service/vehicles.service';
import { RoutesService } from '../routes-stops/service/routes.service';
import { DevicesService, type Device } from './service/devices.service';

const PAGE_SIZE = 25;

@Component({
  selector: 'adm-device-detail-page',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    HlmSpinnerImports,
    ErrorState,
  ],
  providers: [provideIcons({ lucideChevronLeft })],
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4">
      <a routerLink="/devices" hlmBtn variant="ghost" size="sm" class="text-muted-foreground -ml-2 self-start">
        <ng-icon name="lucideChevronLeft" class="mr-1" />
        All devices
      </a>

      @if (deviceResource.error()) {
        <adm-error-state (retry)="deviceResource.reload()" />
      } @else if (deviceResource.isLoading() && !device()) {
        <div class="text-muted-foreground flex items-center gap-3 py-16">
          <hlm-spinner class="size-4" />
          Loading device…
        </div>
      } @else if (device(); as d) {
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-semibold tracking-tight">{{ d.deviceName || d.busId }}</h1>
          <span hlmBadge variant="outline">{{ d.busId }}</span>
          <span class="inline-flex items-center gap-1.5 text-sm">
            <span class="size-2 rounded-full" [class.bg-emerald-500]="d.online" [class.bg-slate-400]="!d.online"></span>
            <span [class.text-emerald-600]="d.online" [class.text-muted-foreground]="!d.online">
              {{ d.online ? 'Online' : 'Offline' }}
            </span>
            @if (d.lastSeenAt) {
              <span class="text-muted-foreground">· last seen {{ d.lastSeenAt | date: 'medium' }}</span>
            }
          </span>
        </div>

        <!-- What this tracker is mounted on and which route it serves -->
        <section hlmCard class="p-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="flex flex-col gap-1.5 text-sm">
              <span class="text-muted-foreground text-xs">Mounted on vehicle</span>
              <select hlmInput class="h-9 text-sm" (change)="save(d, { vehicleId: $any($event.target).value || null })">
                <option value="" [selected]="!d.vehicleId">Unassigned</option>
                @for (v of vehicles(); track v.vehicleId) {
                  <option [value]="v.vehicleId" [selected]="v.vehicleId === d.vehicleId">
                    {{ v.registrationNumber }}
                  </option>
                }
              </select>
            </label>
            <label class="flex flex-col gap-1.5 text-sm">
              <span class="text-muted-foreground text-xs">Route it serves</span>
              <select hlmInput class="h-9 text-sm" (change)="save(d, { routeId: $any($event.target).value || null })">
                <option value="" [selected]="!d.routeId">No route</option>
                @for (r of routes(); track r.routeId) {
                  <option [value]="r.routeId" [selected]="r.routeId === d.routeId">{{ r.code }} — {{ r.name }}</option>
                }
              </select>
            </label>
          </div>
          <p class="text-muted-foreground mt-3 text-xs">
            The route is what lets the platform work out which stop the bus is at and how long
            segments take. Without one, positions are still recorded and shown on the map.
          </p>
        </section>

        <!-- Everything this device has reported -->
        <section hlmCard>
          <div class="flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 class="text-sm font-semibold">Position history</h2>
              <p class="text-muted-foreground text-xs">Every fix this device has reported, newest first.</p>
            </div>
            <span hlmBadge variant="outline">{{ total() }} records</span>
          </div>

          @if (positionsResource.error()) {
            <adm-error-state (retry)="positionsResource.reload()" />
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
                  <tr>
                    <th class="px-4 py-2">Recorded at</th>
                    <th class="px-4 py-2">Latitude</th>
                    <th class="px-4 py-2">Longitude</th>
                    <th class="px-4 py-2">Speed</th>
                    <th class="px-4 py-2">Heading</th>
                    <th class="px-4 py-2">Satellites</th>
                    <th class="px-4 py-2">HDOP</th>
                  </tr>
                </thead>
                <tbody>
                  @if (positionsResource.isLoading()) {
                    <tr><td colspan="7" class="px-4 py-8 text-center"><hlm-spinner class="size-4" /></td></tr>
                  } @else {
                    @for (p of positions(); track p.id) {
                      <tr class="border-t">
                        <td class="px-4 py-2">{{ p.observedAt | date: 'medium' }}</td>
                        <td class="text-muted-foreground px-4 py-2">{{ p.lat | number: '1.5-5' }}</td>
                        <td class="text-muted-foreground px-4 py-2">{{ p.lon | number: '1.5-5' }}</td>
                        <td class="text-muted-foreground px-4 py-2">
                          {{ p.speedMps != null ? (p.speedMps * 3.6 | number: '1.0-1') + ' km/h' : '—' }}
                        </td>
                        <td class="text-muted-foreground px-4 py-2">{{ p.headingDeg != null ? p.headingDeg + '°' : '—' }}</td>
                        <td class="text-muted-foreground px-4 py-2">{{ p.satellites ?? '—' }}</td>
                        <td class="text-muted-foreground px-4 py-2">{{ p.hdop ?? '—' }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="7" class="text-muted-foreground px-4 py-8 text-center">
                          This device has not reported a position yet.
                        </td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>

            @if (totalPages() > 1) {
              <div class="flex items-center justify-between border-t px-4 py-3">
                <span class="text-muted-foreground text-xs">
                  Page {{ page() + 1 }} of {{ totalPages() }}
                </span>
                <div class="flex gap-2">
                  <button hlmBtn variant="outline" size="sm" [disabled]="page() === 0" (click)="page.set(page() - 1)">
                    Previous
                  </button>
                  <button
                    hlmBtn
                    variant="outline"
                    size="sm"
                    [disabled]="page() >= totalPages() - 1"
                    (click)="page.set(page() + 1)"
                  >
                    Next
                  </button>
                </div>
              </div>
            }
          }
        </section>
      }
    </div>
  `,
})
export default class DeviceDetailPage {
  private readonly _devices = inject(DevicesService);
  private readonly _vehicles = inject(VehiclesService);
  private readonly _routes = inject(RoutesService);
  private readonly _route = inject(ActivatedRoute);

  protected readonly busId = this._route.snapshot.paramMap.get('busId') ?? '';
  protected readonly page = signal(0);

  protected readonly deviceResource = rxResource({ stream: () => this._devices.get(this.busId) });
  protected readonly positionsResource = rxResource({
    params: () => ({ page: this.page() }),
    stream: ({ params }) => this._devices.positions(this.busId, params.page, PAGE_SIZE),
  });
  protected readonly vehiclesResource = rxResource({ stream: () => this._vehicles.getVehicles({ size: 200 }) });
  protected readonly routesResource = rxResource({ stream: () => this._routes.getRoutes({ size: 200 }) });

  protected readonly device = computed(() => this.deviceResource.value());
  protected readonly positions = computed(() => this.positionsResource.value()?.content ?? []);
  protected readonly total = computed(() => this.positionsResource.value()?.totalElements ?? 0);
  protected readonly totalPages = computed(() => this.positionsResource.value()?.totalPages ?? 0);
  protected readonly vehicles = computed(() => this.vehiclesResource.value()?.content ?? []);
  protected readonly routes = computed(() => this.routesResource.value()?.content ?? []);

  // Send the whole record: a null field means "clear it", so omitting the others would wipe them.
  protected save(d: Device, change: Partial<Device>): void {
    this._devices
      .update(d.busId, {
        vehicleId: d.vehicleId,
        routeId: d.routeId,
        deviceName: d.deviceName,
        active: d.active,
        ...change,
      })
      .subscribe({
        next: () => {
          toast.success('Device updated');
          this.deviceResource.reload();
        },
        error: () => toast.error('Could not update device'),
      });
  }
}
