import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { EMPTY, map, of } from 'rxjs';
import { DevicesService } from '../devices/service/devices.service';
import { OrganizationsService } from '../operators/service/organizations.service';
import { VehiclesService } from './service/vehicles.service';

@Component({
  selector: 'yugo-vehicle-detail-page',
  imports: [RouterLink, DatePipe, DecimalPipe, TranslocoModule, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  providers: [provideIcons({ lucideChevronLeft })],
  template: `
    <div *transloco="let t; prefix: 'fleet.detail'" class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
      <a routerLink="/fleet" hlmBtn variant="ghost" size="sm" class="-ml-2 self-start text-muted-foreground">
        <ng-icon name="lucideChevronLeft" class="mr-1" />
        {{ t('back') }}
      </a>

      @if (vehicleResource.isLoading() && !vehicle()) {
        <div class="flex items-center gap-3 py-16 text-muted-foreground">
          <hlm-spinner class="size-4" />
          {{ t('loading') }}
        </div>
      } @else if (vehicle(); as v) {
        <!-- Title -->
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-semibold tracking-tight">{{ v.registrationNumber }}</h1>
          <span hlmBadge variant="outline">{{ v.vehicleType }}</span>
          <span
            hlmBadge
            variant="outline"
            [class.text-emerald-600]="v.status === 'AVAILABLE'"
            [class.text-amber-600]="v.status === 'IN_MAINTENANCE'"
            [class.text-slate-500]="v.status === 'OUT_OF_SERVICE' || v.status === 'DECOMMISSIONED'"
          >{{ v.status }}</span>
        </div>

        <!-- Details -->
        <section hlmCard>
          <dl hlmCardContent class="divide-y py-0">
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('fields.make') }} / {{ t('fields.model') }}</dt>
              <dd class="text-sm font-medium">{{ (v.make || '—') }} {{ v.model || '' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('fields.year') }}</dt>
              <dd class="text-sm font-medium">{{ v.year || '—' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('fields.fuelType') }}</dt>
              <dd class="text-sm font-medium">{{ v.fuelType || '—' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('cards.capacity.label') }}</dt>
              <dd class="text-sm font-medium">{{ v.capacity }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('cards.assignment.label') }}</dt>
              <dd class="text-sm font-medium">{{ v.currentAssignmentId ? 'Assigned' : t('unassigned') }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('fields.lastMaintenanceDate') }}</dt>
              <dd class="text-sm font-medium">{{ v.lastMaintenanceDate ? (v.lastMaintenanceDate | date: 'mediumDate') : t('emptyDate') }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('cards.maintenance.label') }}</dt>
              <dd class="text-sm font-medium">{{ v.nextMaintenanceDate ? (v.nextMaintenanceDate | date: 'mediumDate') : t('emptyDate') }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">{{ t('fields.createdAt') }}</dt>
              <dd class="text-sm font-medium">{{ v.createdAt ? (v.createdAt | date: 'mediumDate') : '—' }}</dd>
            </div>
            @if (v.orgId) {
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">Operator</dt>
                <dd class="text-sm font-medium">{{ orgName() ?? '—' }}</dd>
              </div>
            }
          </dl>
        </section>

        <!-- Where this vehicle is, and which tracker reports it -->
        <section hlmCard>
          <div class="flex items-center justify-between gap-4 border-b px-6 py-4">
            <div>
              <h2 class="text-sm font-semibold">Tracking</h2>
              <p class="text-muted-foreground text-xs">The GPS tracker mounted on this vehicle.</p>
            </div>
            @if (device(); as d) {
              <a [routerLink]="['/devices', d.busId]" hlmBtn variant="outline" size="sm">Device history</a>
            }
          </div>

          @if (deviceResource.isLoading()) {
            <div class="text-muted-foreground flex items-center gap-3 px-6 py-8">
              <hlm-spinner class="size-4" />
              Checking for a tracker…
            </div>
          } @else if (device(); as d) {
            <dl class="divide-y px-6">
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">Tracker</dt>
                <dd class="text-sm font-medium">{{ d.deviceName || d.busId }}</dd>
              </div>
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">Signal</dt>
                <dd class="inline-flex items-center gap-1.5 text-sm font-medium">
                  <span class="size-2 rounded-full" [class.bg-emerald-500]="d.online" [class.bg-slate-400]="!d.online"></span>
                  {{ d.online ? 'Online' : 'Offline' }}
                  @if (d.lastSeenAt) {
                    <span class="text-muted-foreground font-normal">· {{ d.lastSeenAt | date: 'short' }}</span>
                  }
                </dd>
              </div>
              @if (position(); as p) {
                <div class="flex items-center justify-between gap-6 py-3">
                  <dt class="text-muted-foreground text-sm">Last position</dt>
                  <dd class="text-sm font-medium">
                    {{ p.lat | number: '1.5-5' }}, {{ p.lon | number: '1.5-5' }}
                  </dd>
                </div>
                <div class="flex items-center justify-between gap-6 py-3">
                  <dt class="text-muted-foreground text-sm">Reported at</dt>
                  <dd class="text-sm font-medium">{{ p.observedAt | date: 'medium' }}</dd>
                </div>
              }
            </dl>
          } @else {
            <div class="px-6 py-8">
              <p class="text-muted-foreground text-sm">
                No tracker is mounted on this vehicle, so it will not appear on the live map.
              </p>
              <a routerLink="/devices" hlmBtn variant="outline" size="sm" class="mt-3">Manage devices</a>
            </div>
          }
        </section>
      } @else {
        <div class="py-16 text-center text-muted-foreground">{{ t('notFound') }}</div>
      }
    </div>
  `,
})
export default class VehicleDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _vehiclesService = inject(VehiclesService);
  private readonly _devices = inject(DevicesService);
  private readonly _orgs = inject(OrganizationsService);

  protected readonly vehicleId = toSignal(this._route.paramMap.pipe(map((params) => params.get('vehicleId') ?? '')));

  protected readonly vehicleResource = rxResource({
    params: () => this.vehicleId(),
    stream: ({ params }) => (params ? this._vehiclesService.getVehicle(params) : EMPTY),
  });

  protected readonly vehicle = computed(() => this.vehicleResource.value());

  // Devices are keyed by their own tracker id, so the vehicle's tracker is found by
  // scanning the (small) device list rather than by a lookup the API doesn't offer.
  protected readonly deviceResource = rxResource({
    params: () => this.vehicleId(),
    stream: ({ params }) =>
      params ? this._devices.list().pipe(map((all) => all.find((d) => d.vehicleId === params) ?? null)) : EMPTY,
  });
  protected readonly device = computed(() => this.deviceResource.value());

  protected readonly positionResource = rxResource({
    params: () => this.vehicleId(),
    stream: ({ params }) => (params ? this._devices.vehiclePosition(params) : EMPTY),
  });
  protected readonly position = computed(() => this.positionResource.value());

  private readonly _orgResource = rxResource({
    params: () => this.vehicle()?.orgId ?? '',
    stream: ({ params }) => (params ? this._orgs.getOrganization(params) : of(null)),
  });
  protected readonly orgName = computed(() => this._orgResource.value()?.name ?? null);
}
