import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ErrorState } from '@shared/components/error-state/error-state';
import { RoutesService } from '../routes-stops/service/routes.service';
import { VehiclesService } from '../fleet/service/vehicles.service';
import { DevicesService, type Device } from './service/devices.service';

@Component({
  selector: 'adm-devices-page',
  imports: [DatePipe, HlmBadgeImports, HlmCardImports, HlmSpinnerImports, ErrorState],
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-primary text-[11px] font-bold tracking-[0.14em] uppercase">Operations</p>
          <h1 class="text-xl font-bold">GPS Devices</h1>
          <p class="text-muted-foreground text-sm">Each tracker, what it's mounted on, and where it has been.</p>
        </div>
        <span hlmBadge variant="outline">{{ devices().length }} devices</span>
      </div>

      @if (devicesResource.error()) {
        <adm-error-state (retry)="devicesResource.reload()" />
      } @else {
      <section hlmCard>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
              <tr>
                <th class="px-4 py-2">Device</th>
                <th class="px-4 py-2">Status</th>
                <th class="px-4 py-2">Bus</th>
                <th class="px-4 py-2">Route</th>
                <th class="px-4 py-2">Last position</th>
              </tr>
            </thead>
            <tbody>
              @if (devicesResource.isLoading()) {
                <tr><td colspan="5" class="px-4 py-8 text-center"><hlm-spinner class="size-4" /></td></tr>
              } @else {
                @for (d of devices(); track d.busId) {
                  <tr class="hover:bg-muted/40 cursor-pointer border-t" (click)="open(d)">
                    <td class="px-4 py-3">
                      <div class="font-medium">{{ d.deviceName || d.busId }}</div>
                      <div class="text-muted-foreground text-xs">{{ d.busId }}</div>
                    </td>
                    <td class="px-4 py-3">
                      <span class="inline-flex items-center gap-1.5">
                        <span class="size-2 rounded-full" [class.bg-emerald-500]="d.online" [class.bg-slate-400]="!d.online"></span>
                        <span [class.text-emerald-600]="d.online" [class.text-muted-foreground]="!d.online">
                          {{ d.online ? 'Online' : 'Offline' }}
                        </span>
                      </span>
                    </td>
                    <td class="text-muted-foreground px-4 py-3">{{ vehicleLabel(d.vehicleId) }}</td>
                    <td class="text-muted-foreground px-4 py-3">{{ routeLabel(d.routeId) }}</td>
                    <td class="text-muted-foreground px-4 py-3">
                      {{ d.lastSeenAt ? (d.lastSeenAt | date: 'short') : '—' }}
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="text-muted-foreground px-4 py-8 text-center">No devices registered yet.</td></tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>
      }
    </div>
  `,
})
export default class DevicesPage {
  private readonly _devices = inject(DevicesService);
  private readonly _vehicles = inject(VehiclesService);
  private readonly _routes = inject(RoutesService);
  private readonly _router = inject(Router);

  protected readonly devicesResource = rxResource({ stream: () => this._devices.list() });
  protected readonly vehiclesResource = rxResource({ stream: () => this._vehicles.getVehicles({ size: 200 }) });
  protected readonly routesResource = rxResource({ stream: () => this._routes.getRoutes({ size: 200 }) });

  protected readonly devices = computed(() => this.devicesResource.value() ?? []);
  protected readonly vehicles = computed(() => this.vehiclesResource.value()?.content ?? []);
  protected readonly routes = computed(() => this.routesResource.value()?.content ?? []);

  protected vehicleLabel(vehicleId: string | null): string {
    if (!vehicleId) return 'Unassigned';
    return this.vehicles().find((v) => v.vehicleId === vehicleId)?.registrationNumber ?? 'Unassigned';
  }

  protected routeLabel(routeId: string | null): string {
    if (!routeId) return 'No route';
    const r = this.routes().find((x) => x.routeId === routeId);
    return r ? `${r.code} — ${r.name}` : 'No route';
  }

  protected open(d: Device): void {
    this._router.navigate(['/devices', d.busId]);
  }
}
