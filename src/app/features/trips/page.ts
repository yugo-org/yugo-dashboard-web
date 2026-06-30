import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';

import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBus, lucideChevronLeft, lucideChevronRight, lucideRefreshCw, lucideRoute } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { TripsService } from './service/trips.service';
import { VEHICLE_TRIP_STATUSES } from './types';

type TripsTab = 'passenger' | 'vehicle';

@Component({
  selector: 'yugo-trips-page',
  imports: [
    DatePipe,
    FormsModule,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    HlmSpinnerImports,
    HlmTableImports,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideBus, lucideChevronLeft, lucideChevronRight, lucideRefreshCw, lucideRoute })],
  template: `
    <div *transloco="let t; prefix: 'trips.page'" class="@container/main flex flex-1 flex-col gap-4">
      <header class="flex flex-col gap-3 border-b pb-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <nav class="bg-background flex w-fit rounded-md border p-1 text-sm">
          <button
            type="button"
            class="rounded px-3 py-1.5 font-medium"
            [class.bg-primary]="activeTab() === 'passenger'"
            [class.text-primary-foreground]="activeTab() === 'passenger'"
            (click)="activeTab.set('passenger')"
          >
            {{ t('tabs.passenger') }}
          </button>
          <button
            type="button"
            class="rounded px-3 py-1.5 font-medium"
            [class.bg-primary]="activeTab() === 'vehicle'"
            [class.text-primary-foreground]="activeTab() === 'vehicle'"
            (click)="activeTab.set('vehicle')"
          >
            {{ t('tabs.vehicle') }}
          </button>
        </nav>
      </header>

      @if (activeTab() === 'passenger') {
        <section hlmCard class="overflow-hidden">
          <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <button
              type="button"
              hlmBtn
              size="sm"
              [variant]="activeOnly() ? 'default' : 'outline'"
              (click)="toggleActiveOnly()"
            >
              <ng-icon name="lucideRoute" />
              {{ t('activeOnly') }}
            </button>
            <button type="button" hlmBtn size="sm" variant="ghost" (click)="refreshPassenger()">
              <ng-icon name="lucideRefreshCw" />
              {{ t('refresh') }}
            </button>
            <span class="text-muted-foreground ml-auto text-sm">
              {{ activeOnly() ? activeTrips().length : totalPassengerTrips() }} {{ t('records') }}
            </span>
            @if (passengerResource.isLoading() || activeTripsResource.isLoading()) {
              <hlm-spinner class="size-4" />
            }
          </div>

          <div hlmTableContainer>
            <table hlmTable>
              <thead hlmTHead>
                <tr hlmTr>
                  <th hlmTh>{{ t('columns.trip') }}</th>
                  <th hlmTh>{{ t('columns.device') }}</th>
                  <th hlmTh>{{ t('columns.status') }}</th>
                  <th hlmTh>{{ t('columns.fare') }}</th>
                  <th hlmTh>{{ t('columns.started') }}</th>
                  <th hlmTh>{{ t('columns.completed') }}</th>
                </tr>
              </thead>
              <tbody hlmTBody>
                @for (trip of displayedPassengerTrips(); track trip.tripId) {
                  <tr hlmTr>
                    <td hlmTd class="font-mono text-xs">{{ trip.tripId }}</td>
                    <td hlmTd class="font-mono text-xs">{{ trip.deviceId }}</td>
                    <td hlmTd>
                      <span hlmBadge variant="outline">{{ trip.status }}</span>
                    </td>
                    <td hlmTd>{{ formatMoney(trip.discountedFare) }}</td>
                    <td hlmTd>{{ trip.startedAt | date: 'medium' }}</td>
                    <td hlmTd>{{ trip.completedAt ? (trip.completedAt | date: 'medium') : '-' }}</td>
                  </tr>
                } @empty {
                  <tr hlmTr>
                    <td hlmTd colspan="6" class="text-muted-foreground py-8 text-center">{{ t('empty') }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (!activeOnly()) {
            <div class="flex items-center justify-between border-t px-4 py-3">
              <p class="text-muted-foreground text-sm">{{ passengerTrips().length }} of {{ totalPassengerTrips() }}</p>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  hlmBtn
                  size="icon-sm"
                  variant="outline"
                  [disabled]="passengerPage() === 0"
                  (click)="passengerPage.update((page) => page - 1)"
                >
                  <ng-icon name="lucideChevronLeft" />
                </button>
                <span class="text-muted-foreground min-w-20 text-center text-sm"
                  >{{ passengerPage() + 1 }} / {{ passengerTotalPages() }}</span
                >
                <button
                  type="button"
                  hlmBtn
                  size="icon-sm"
                  variant="outline"
                  [disabled]="passengerPage() + 1 >= passengerTotalPages()"
                  (click)="passengerPage.update((page) => page + 1)"
                >
                  <ng-icon name="lucideChevronRight" />
                </button>
              </div>
            </div>
          }
        </section>
      } @else {
        <section hlmCard class="overflow-hidden">
          <div class="grid grid-cols-1 gap-2 border-b px-4 py-3 md:grid-cols-[1fr_1fr_180px_auto]">
            <input
              hlmInput
              class="h-9 text-sm"
              [placeholder]="t('filters.vehicleId')"
              [ngModel]="vehicleId()"
              (ngModelChange)="setVehicleId($event)"
            />
            <input
              hlmInput
              class="h-9 text-sm"
              [placeholder]="t('filters.operatorId')"
              [ngModel]="operatorId()"
              (ngModelChange)="setOperatorId($event)"
            />
            <select hlmInput class="h-9 text-sm" [ngModel]="vehicleStatus()" (ngModelChange)="setVehicleStatus($event)">
              <option value="">{{ t('filters.status') }}</option>
              @for (status of vehicleStatuses; track status) {
                <option [value]="status">{{ status }}</option>
              }
            </select>
            <button type="button" hlmBtn size="sm" variant="ghost" (click)="vehicleTripsResource.reload()">
              <ng-icon name="lucideRefreshCw" />
              {{ t('refresh') }}
            </button>
          </div>

          <div hlmTableContainer>
            <table hlmTable>
              <thead hlmTHead>
                <tr hlmTr>
                  <th hlmTh>{{ t('columns.trip') }}</th>
                  <th hlmTh>{{ t('columns.vehicle') }}</th>
                  <th hlmTh>{{ t('columns.route') }}</th>
                  <th hlmTh>{{ t('columns.status') }}</th>
                  <th hlmTh>{{ t('columns.started') }}</th>
                  <th hlmTh>{{ t('columns.completed') }}</th>
                </tr>
              </thead>
              <tbody hlmTBody>
                @for (trip of vehicleTrips(); track trip.tripId) {
                  <tr hlmTr>
                    <td hlmTd class="font-mono text-xs">{{ trip.tripId }}</td>
                    <td hlmTd class="font-mono text-xs">{{ trip.vehicleId }}</td>
                    <td hlmTd class="font-mono text-xs">{{ trip.routeId || '-' }}</td>
                    <td hlmTd>
                      <span hlmBadge variant="outline">{{ trip.status }}</span>
                    </td>
                    <td hlmTd>{{ trip.actualStart ? (trip.actualStart | date: 'medium') : '-' }}</td>
                    <td hlmTd>{{ trip.actualEnd ? (trip.actualEnd | date: 'medium') : '-' }}</td>
                  </tr>
                } @empty {
                  <tr hlmTr>
                    <td hlmTd colspan="6" class="text-muted-foreground py-8 text-center">{{ t('empty') }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex items-center justify-between border-t px-4 py-3">
            <p class="text-muted-foreground text-sm">{{ vehicleTrips().length }} of {{ totalVehicleTrips() }}</p>
            <div class="flex items-center gap-1">
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="outline"
                [disabled]="vehiclePage() === 0"
                (click)="vehiclePage.update((page) => page - 1)"
              >
                <ng-icon name="lucideChevronLeft" />
              </button>
              <span class="text-muted-foreground min-w-20 text-center text-sm"
                >{{ vehiclePage() + 1 }} / {{ vehicleTotalPages() }}</span
              >
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="outline"
                [disabled]="vehiclePage() + 1 >= vehicleTotalPages()"
                (click)="vehiclePage.update((page) => page + 1)"
              >
                <ng-icon name="lucideChevronRight" />
              </button>
            </div>
          </div>
        </section>
      }
    </div>
  `,
})
export default class TripsPage {
  private readonly _tripsService = inject(TripsService);

  protected readonly vehicleStatuses = VEHICLE_TRIP_STATUSES;
  protected readonly activeTab = signal<TripsTab>('passenger');
  protected readonly activeOnly = signal(false);
  protected readonly passengerPage = signal(0);
  protected readonly vehiclePage = signal(0);
  protected readonly pageSize = 20;
  protected readonly vehicleId = signal('');
  protected readonly operatorId = signal('');
  protected readonly vehicleStatus = signal('');

  protected readonly passengerResource = rxResource({
    params: () => ({ page: this.passengerPage(), size: this.pageSize, sort: 'startedAt,desc' }),
    stream: ({ params }) => this._tripsService.getTrips(params),
  });

  protected readonly activeTripsResource = rxResource({
    stream: () => this._tripsService.getAllActiveTrips(),
  });

  protected readonly vehicleTripsResource = rxResource({
    params: () => ({
      page: this.vehiclePage(),
      size: this.pageSize,
      sort: 'createdAt,desc',
      vehicleId: this.vehicleId(),
      operatorId: this.operatorId(),
      status: this.vehicleStatus(),
    }),
    stream: ({ params }) => this._tripsService.getVehicleTrips(params),
  });

  protected readonly passengerTrips = computed(() => this.passengerResource.value()?.content ?? []);
  protected readonly activeTrips = computed(() => this.activeTripsResource.value() ?? []);
  protected readonly displayedPassengerTrips = computed(() =>
    this.activeOnly() ? this.activeTrips() : this.passengerTrips()
  );
  protected readonly totalPassengerTrips = computed(() => this.passengerResource.value()?.totalElements ?? 0);
  protected readonly passengerTotalPages = computed(() => this.passengerResource.value()?.totalPages ?? 1);
  protected readonly vehicleTrips = computed(() => this.vehicleTripsResource.value()?.content ?? []);
  protected readonly totalVehicleTrips = computed(() => this.vehicleTripsResource.value()?.totalElements ?? 0);
  protected readonly vehicleTotalPages = computed(() => this.vehicleTripsResource.value()?.totalPages ?? 1);

  protected toggleActiveOnly(): void {
    this.activeOnly.update((value) => !value);
  }

  protected refreshPassenger(): void {
    this.passengerResource.reload();
    this.activeTripsResource.reload();
  }

  protected setVehicleId(value: string): void {
    this.vehicleId.set(value);
    this.vehiclePage.set(0);
  }

  protected setOperatorId(value: string): void {
    this.operatorId.set(value);
    this.vehiclePage.set(0);
  }

  protected setVehicleStatus(value: string): void {
    this.vehicleStatus.set(value);
    this.vehiclePage.set(0);
  }

  protected formatMoney(value: number | null | undefined): string {
    return `Rs. ${Number(value ?? 0).toFixed(2)}`;
  }
}
