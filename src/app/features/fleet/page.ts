import { DatePipe } from '@angular/common';
import { Component, DestroyRef, TemplateRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService, translateSignal } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeIndianRupee, lucideBus, lucidePlus, lucideTrash2, lucideWrench } from '@ng-icons/lucide';
import { DataTable, DataTableStateChangeEvent } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { VEHICLE_STATUSES, VEHICLE_TYPES, Vehicle, VehicleStatus, VehicleType } from '@shared/models/vehicle';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { CellContext, ColumnDef, PaginationState, SortingState } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';
import { VehicleForm } from './components/form/vehicle-form';
import { VehiclesService } from './service/vehicles.service';

interface FleetFilterModel {
  status: '' | VehicleStatus;
  vehicleType: '' | VehicleType;
  orgId: string;
}

@Component({
  selector: 'yugo-fleet-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    DataTable,
    TranslocoModule,
    OverviewMetricCard,
    FormField,
    FormRoot,
  ],
  providers: [provideIcons({ lucideBadgeIndianRupee, lucideBus, lucidePlus, lucideTrash2, lucideWrench })],
  template: `
    <div *transloco="let t; prefix: 'fleet.page'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t(isAdmin() ? 'adminDescription' : 'operatorDescription') }}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ totalVehicles() }} {{ t('countLabel') }}</span>
            @if (canManageFleet()) {
              <button type="button" hlmBtn (click)="createVehicle()">
                <ng-icon name="lucidePlus" />
                {{ t('createBtn') }}
              </button>
            }
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card
          [title]="t('metrics.totalVehicles.title')"
          [value]="totalVehicles().toString()"
          [description]="t('metrics.totalVehicles.description')"
          icon="lucideBus"
          [tooltip]="t('metrics.totalVehicles.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 2, 2, 3, 3]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.available.title')"
          [value]="availableVehicles().toString()"
          [description]="t('metrics.available.description')"
          icon="lucideBus"
          [tooltip]="t('metrics.available.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[2, 2, 2, 3, 3, 4]"
          chartColor="hsl(var(--primary))"
        />
        <adm-metric-card
          [title]="t('metrics.maintenance.title')"
          [value]="maintenanceVehicles().toString()"
          [description]="t('metrics.maintenance.description')"
          icon="lucideWrench"
          [tooltip]="t('metrics.maintenance.tooltip')"
          trendValue="+0%"
          [trendUp]="false"
          [chartData]="[1, 1, 1, 2, 2, 2]"
          chartColor="hsl(var(--destructive))"
        />
        <adm-metric-card
          [title]="t('metrics.capacity.title')"
          [value]="totalCapacity().toString()"
          [description]="t('metrics.capacity.description')"
          icon="lucideBadgeIndianRupee"
          [tooltip]="t('metrics.capacity.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[10, 15, 16, 18, 20, 22]"
          chartColor="hsl(var(--primary))"
        />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('filters.title') }}</h2>
              <p hlmCardDescription>{{ t(isAdmin() ? 'filters.adminDescription' : 'filters.operatorDescription') }}</p>
            </div>
            @if (filtersActive()) {
              <button type="button" hlmBtn variant="ghost" size="sm" (click)="clearFilters()">{{ t('filters.clear') }}</button>
            }
          </div>
        </div>

        <form class="grid gap-3 p-6 md:grid-cols-2 xl:grid-cols-3" [formRoot]="filterForm">
          <select
            class="border-input bg-background h-10 rounded-md border px-3 text-sm"
            [formField]="filterForm.status"
          >
            <option value="">{{ t('filters.status') }}</option>
            @for (status of statuses; track status) {
              <option [value]="status">{{ status }}</option>
            }
          </select>

          <select
            class="border-input bg-background h-10 rounded-md border px-3 text-sm"
            [formField]="filterForm.vehicleType"
          >
            <option value="">{{ t('filters.vehicleType') }}</option>
            @for (type of vehicleTypes; track type) {
              <option [value]="type">{{ type }}</option>
            }
          </select>

          @if (isAdmin()) {
            <input hlmInput [formField]="filterForm.orgId" [placeholder]="t('filters.orgId')" />
          }
        </form>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table
            mode="server"
            [columns]="columns"
            [data]="vehicles()"
            [totalElements]="totalVehicles()"
            [isLoading]="vehiclesResource.isLoading()"
            [paginationState]="pagination()"
            [sortingState]="sorting()"
            [pageSizeOptions]="[10, 25, 50]"
            [enableColumnResizing]="true"
            [rowLink]="vehicleRowLink"
            (stateChange)="handleStateChange($event)"
          >
            <ng-template #registrationCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.registrationNumber }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.vehicleId }}</span>
              </div>
            </ng-template>

            <ng-template #statusCell let-context>
              <span hlmBadge variant="outline">{{ context.getValue() }}</span>
            </ng-template>

            <ng-template #orgCell let-context>
              <span class="text-sm">{{ context.getValue() || t('table.unassignedOrg') }}</span>
            </ng-template>

            <ng-template #actionsCell let-context>
              @if (canManageFleet()) {
                <button type="button" hlmBtn size="sm" variant="ghost" (click)="deleteVehicle($event, context.row.original)">
                  <ng-icon name="lucideTrash2" />
                </button>
              }
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class FleetPage {
  private readonly _vehiclesService = inject(VehiclesService);
  private readonly _authService = inject(AuthService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _transloco = inject(TranslocoService);

  protected readonly isAdmin = this._authService.isAdmin;
  protected readonly currentUser = this._authService.currentUser;
  protected readonly canManageFleet = computed(() => {
    const role = this.currentUser()?.role;
    return role === 'ADMIN' || role === 'ORG_OWNER' || role === 'OPERATOR';
  });

  protected readonly statuses = VEHICLE_STATUSES;
  protected readonly vehicleTypes = VEHICLE_TYPES;

  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 10 });
  protected readonly sorting = signal<SortingState>([{ id: 'registrationNumber', desc: false }]);

  private readonly _filterModel = signal<FleetFilterModel>({ status: '', vehicleType: '', orgId: '' });
  protected readonly filterForm = form(this._filterModel);

  protected readonly registrationCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Vehicle, string>>>('registrationCell');
  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Vehicle, VehicleStatus>>>('statusCell');
  protected readonly orgCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Vehicle, string | null | undefined>>>('orgCell');
  protected readonly actionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Vehicle, unknown>>>('actionsCell');

  protected readonly vehiclesResource = rxResource({
    params: () => ({
      pagination: this.pagination(),
      sorting: this.sorting(),
      filters: this._filterModel(),
      role: this.currentUser()?.role,
      currentOrgId: this.currentUser()?.orgId ?? '',
    }),
    stream: ({ params }) =>
      this._vehiclesService.getVehicles({
        status: params.filters.status || undefined,
        vehicleType: params.filters.vehicleType || undefined,
        orgId: this.isAdmin() ? params.filters.orgId.trim() || undefined : undefined,
        page: params.pagination.pageIndex,
        size: params.pagination.pageSize,
        sort: this.serializeSort(params.sorting),
      }),
  });

  protected readonly vehicles = computed(() => this.vehiclesResource.value()?.content ?? []);
  protected readonly totalVehicles = computed(() => this.vehiclesResource.value()?.totalElements ?? 0);
  protected readonly availableVehicles = computed(() => this.vehicles().filter((vehicle) => vehicle.status === 'AVAILABLE').length);
  protected readonly maintenanceVehicles = computed(
    () => this.vehicles().filter((vehicle) => vehicle.status === 'IN_MAINTENANCE' || vehicle.status === 'OUT_OF_SERVICE').length
  );
  protected readonly totalCapacity = computed(() => this.vehicles().reduce((sum, vehicle) => sum + Number(vehicle.capacity ?? 0), 0));
  protected readonly filtersActive = computed(() => {
    const filters = this._filterModel();
    return !!filters.status || !!filters.vehicleType || !!filters.orgId.trim();
  });
  protected readonly vehicleRowLink = (vehicle: Vehicle) => ['/fleet', vehicle.vehicleId] as const;

  protected readonly columns: ColumnDef<DataTableFeatures, Vehicle>[] = [
    {
      id: 'registrationNumber',
      accessorKey: 'registrationNumber',
      header: translateSignal('page.table.columns.registrationNumber'),
      cell: () => this.registrationCell(),
    },
    {
      id: 'vehicleType',
      accessorKey: 'vehicleType',
      header: translateSignal('page.table.columns.vehicleType'),
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: translateSignal('page.table.columns.status'),
      cell: () => this.statusCell(),
    },
    {
      id: 'capacity',
      accessorKey: 'capacity',
      header: translateSignal('page.table.columns.capacity'),
    },
    {
      id: 'orgId',
      accessorKey: 'orgId',
      header: translateSignal('page.table.columns.orgId'),
      cell: () => this.orgCell(),
    },
    {
      id: 'ownerUserId',
      accessorKey: 'ownerUserId',
      header: translateSignal('page.table.columns.ownerUserId'),
    },
    {
      id: 'actions',
      enableHiding: false,
      enableResizing: false,
      size: 120,
      cell: () => this.actionsCell(),
    },
  ];

  constructor() {
    effect(() => {
      this.updateFilter('status', this.filterForm.status().value() as FleetFilterModel['status']);
    });
    effect(() => {
      this.updateFilter('vehicleType', this.filterForm.vehicleType().value() as FleetFilterModel['vehicleType']);
    });
    effect(() => {
      this.updateFilter('orgId', String(this.filterForm.orgId().value() ?? ''));
    });
  }

  protected createVehicle(): void {
    const dialogRef = this._dialogService.open(VehicleForm, {
      autoFocus: false,
      contentClass: 'sm:min-w-lg',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) this.vehiclesResource.reload();
    });
  }

  protected deleteVehicle(event: Event, vehicle: Vehicle): void {
    event.stopPropagation();
    const confirmed = window.confirm(
      this._transloco.translate('fleet.page.table.deleteConfirm', { registrationNumber: vehicle.registrationNumber })
    );
    if (!confirmed) return;

    this._vehiclesService.deleteVehicle(vehicle.vehicleId).subscribe({
      next: () => {
        toast.success(this._transloco.translate('fleet.toast.vehicleDeleted'));
        this.vehiclesResource.reload();
      },
      error: () => {
        toast.error(this._transloco.translate('fleet.toast.vehicleDeleteFailed'));
      },
    });
  }

  protected clearFilters(): void {
    this._filterModel.set({ status: '', vehicleType: '', orgId: '' });
    this.filterForm.status().value.set('');
    this.filterForm.vehicleType().value.set('');
    this.filterForm.orgId().value.set('');
    this.pagination.update((state) => ({ ...state, pageIndex: 0 }));
  }

  protected handleStateChange(event: DataTableStateChangeEvent): void {
    this.pagination.set(event.pagination);
    this.sorting.set(event.sorting.length ? event.sorting : [{ id: 'registrationNumber', desc: false }]);
  }

  private updateFilter<K extends keyof FleetFilterModel>(key: K, value: FleetFilterModel[K]): void {
    this._filterModel.update((current) => ({ ...current, [key]: value }));
    this.pagination.update((state) => ({ ...state, pageIndex: 0 }));
  }

  private serializeSort(sorting: SortingState): string {
    const sort = sorting[0];
    return sort ? `${sort.id},${sort.desc ? 'desc' : 'asc'}` : 'registrationNumber,asc';
  }
}
