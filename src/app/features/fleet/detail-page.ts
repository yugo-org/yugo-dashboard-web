import { DatePipe } from '@angular/common';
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
import { EMPTY, map } from 'rxjs';
import { VehiclesService } from './service/vehicles.service';

@Component({
  selector: 'yugo-vehicle-detail-page',
  imports: [RouterLink, DatePipe, TranslocoModule, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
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
              <dd class="text-sm font-medium">{{ v.createdAt | date: 'mediumDate' }}</dd>
            </div>
            @if (v.orgId) {
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">{{ t('fields.orgId') }}</dt>
                <dd class="text-muted-foreground truncate font-mono text-xs">{{ v.orgId }}</dd>
              </div>
            }
          </dl>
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

  protected readonly vehicleId = toSignal(this._route.paramMap.pipe(map((params) => params.get('vehicleId') ?? '')));

  protected readonly vehicleResource = rxResource({
    params: () => this.vehicleId(),
    stream: ({ params }) => (params ? this._vehiclesService.getVehicle(params) : EMPTY),
  });

  protected readonly vehicle = computed(() => this.vehicleResource.value());
}
