import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBus, lucideChevronLeft, lucideClipboardList, lucideShieldCheck, lucideWrench } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { EMPTY, map } from 'rxjs';
import { VehiclesService } from './service/vehicles.service';

@Component({
  selector: 'yugo-vehicle-detail-page',
  imports: [RouterLink, DatePipe, TranslocoModule, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  providers: [provideIcons({ lucideBus, lucideChevronLeft, lucideClipboardList, lucideShieldCheck, lucideWrench })],
  template: `
    <div *transloco="let t; prefix: 'fleet.detail'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ vehicleResource.value()?.registrationNumber ?? t('titleFallback') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            @if (vehicleResource.value()) {
              <span hlmBadge variant="outline">{{ vehicleResource.value()!.vehicleType }}</span>
              <span hlmBadge variant="outline">{{ vehicleResource.value()!.status }}</span>
            }
            <a routerLink="/fleet" hlmBtn variant="outline">
              <ng-icon name="lucideChevronLeft" />
              {{ t('back') }}
            </a>
          </div>
        </div>
      </section>

      @if (vehicleResource.isLoading() && !vehicleResource.value()) {
        <section hlmCard>
          <div hlmCardContent class="flex items-center gap-3 py-10 text-muted-foreground">
            <hlm-spinner />
            {{ t('loading') }}
          </div>
        </section>
      } @else if (vehicle()) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">{{ t('cards.status.label') }}</p>
              <p class="text-4xl font-semibold tracking-tight">{{ vehicle()!.status }}</p>
              <p class="text-muted-foreground text-sm">{{ t('cards.status.help') }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">{{ t('cards.capacity.label') }}</p>
              <p class="text-4xl font-semibold tracking-tight">{{ vehicle()!.capacity }}</p>
              <p class="text-muted-foreground text-sm">{{ t('cards.capacity.help') }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">{{ t('cards.maintenance.label') }}</p>
              <p class="text-2xl font-semibold tracking-tight">{{ vehicle()!.nextMaintenanceDate || t('emptyDate') }}</p>
              <p class="text-muted-foreground text-sm">{{ t('cards.maintenance.help') }}</p>
            </div>
          </section>
          <section hlmCard>
            <div hlmCardContent class="space-y-2 p-6">
              <p class="text-muted-foreground text-sm">{{ t('cards.assignment.label') }}</p>
              <p class="text-2xl font-semibold tracking-tight break-all">{{ vehicle()!.currentAssignmentId || t('unassigned') }}</p>
              <p class="text-muted-foreground text-sm">{{ t('cards.assignment.help') }}</p>
            </div>
          </section>
        </div>

        <div class="grid gap-6 xl:grid-cols-2">
          <section hlmCard>
            <div hlmCardHeader class="border-b">
              <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('specs.title') }}</h2>
              <p hlmCardDescription>{{ t('specs.description') }}</p>
            </div>
            <div hlmCardContent class="grid gap-4 sm:grid-cols-2">
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.registrationNumber') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.registrationNumber }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.vehicleType') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.vehicleType }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.make') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.make || t('empty') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.model') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.model || t('empty') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.year') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.year || t('empty') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.fuelType') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.fuelType || t('empty') }}</p>
              </div>
            </div>
          </section>

          <section hlmCard>
            <div hlmCardHeader class="border-b">
              <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('ownership.title') }}</h2>
              <p hlmCardDescription>{{ t('ownership.description') }}</p>
            </div>
            <div hlmCardContent class="space-y-4">
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.orgId') }}</p>
                <p class="text-lg font-semibold break-all">{{ vehicle()!.orgId || t('unassigned') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.ownerUserId') }}</p>
                <p class="text-lg font-semibold break-all">{{ vehicle()!.ownerUserId || t('empty') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.lastMaintenanceDate') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.lastMaintenanceDate || t('emptyDate') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-sm">{{ t('fields.createdAt') }}</p>
                <p class="text-lg font-semibold">{{ vehicle()!.createdAt | date: 'medium' }}</p>
                <p class="text-muted-foreground mt-2 text-sm">{{ t('fields.updatedAt') }}: {{ vehicle()!.updatedAt | date: 'medium' }}</p>
              </div>
            </div>
          </section>
        </div>
      } @else {
        <section hlmCard>
          <div hlmCardContent class="py-10 text-center text-muted-foreground">
            {{ t('notFound') }}
          </div>
        </section>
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
