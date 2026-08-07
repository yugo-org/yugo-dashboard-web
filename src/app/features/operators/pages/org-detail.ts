import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService, translateSignal } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideBus, lucideCircleCheck, lucideCircleOff, lucidePlus, lucideUserPlus, lucideUsers } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { OrgMember } from '@shared/models/organization';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { CellContext, ColumnDef, flexRenderComponent } from '@tanstack/angular-table';
import { toast } from '@spartan-ng/brain/sonner';
import { map, EMPTY } from 'rxjs';
import { MemberActionDropdown } from '../components/table/member-action-dropdown';
import { MemberForm } from '../components/form/member-form';
import { OperatorForm } from '../components/form/operator-form';
import { OrganizationsService } from '../service/organizations.service';
import { VehiclesService } from '../../fleet/service/vehicles.service';
import { RoutesService } from '../../routes-stops/service/routes.service';
import { AssignmentsService } from '@core/services/assignments.service';

@Component({
  selector: 'adm-org-detail',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    DataTable,
    TranslocoModule,
  ],
  providers: [
    provideIcons({ lucideArrowLeft, lucideBus, lucideCircleCheck, lucideCircleOff, lucidePlus, lucideUserPlus, lucideUsers }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">

      <!-- Header -->
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <a routerLink="/operators" hlmBtn variant="ghost" size="sm" class="-ml-2 mb-1">
              <ng-icon name="lucideArrowLeft" />
              <span *transloco="let t; prefix: 'operators.orgDetail'">{{ t('backBtn') }}</span>
            </a>
            @if (orgResource.isLoading()) {
              <div class="h-8 w-48 animate-pulse rounded bg-muted"></div>
            } @else if (orgResource.value(); as org) {
              <div>
                <div class="flex items-center gap-3">
                  <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ org.name }}</h1>
                  <span hlmBadge variant="outline" class="text-primary">{{ translateOrgType(org.type) }}</span>
                </div>
                <p hlmCardDescription class="mt-2 text-base">
                  {{ org.regNumber }} &mdash; {{ org.phone }} &mdash; {{ org.address }}
                </p>
              </div>
            }
          </div>
          <div *transloco="let t; prefix: 'operators.orgDetail.members'" class="flex flex-wrap items-center gap-3">
            <button type="button" hlmBtn variant="outline" (click)="addMember()">
              <ng-icon name="lucideUsers" />
              {{ t('addMemberBtn') }}
            </button>
            <button type="button" hlmBtn (click)="addOperator()">
              <ng-icon name="lucideUserPlus" />
              {{ t('addOperatorBtn') }}
            </button>
          </div>
        </div>
      </section>

      <section *transloco="let t; prefix: 'operators.orgDetail.details'" hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('title') }}</h2>
        </div>
        <div hlmCardContent>
          @if (orgResource.isLoading()) {
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              @for (_ of [1, 2, 3, 4]; track $index) {
                <div class="h-24 animate-pulse rounded-lg border bg-muted/30"></div>
              }
            </div>
          } @else if (orgResource.value(); as org) {
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.registrationNumber') }}</p>
                <p class="mt-2 text-base font-semibold">{{ org.regNumber }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.memberCount') }}</p>
                <p class="mt-2 text-base font-semibold">{{ org.memberCount ?? 0 }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.status') }}</p>
                <div class="mt-2">
                  <span
                    hlmBadge
                    variant="outline"
                    class="gap-1.5"
                    [class.text-emerald-700]="org.active"
                    [class.text-slate-600]="!org.active"
                  >
                    <ng-icon [name]="org.active ? 'lucideCircleCheck' : 'lucideCircleOff'" class="size-3.5" />
                    {{ org.active ? t('status.active') : t('status.inactive') }}
                  </span>
                </div>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.createdAt') }}</p>
                <p class="mt-2 text-base font-semibold">
                  {{ org.createdAt ? (org.createdAt | date: 'mediumDate') : t('empty.createdAt') }}
                </p>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Buses + inline assignment -->
      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="flex items-center gap-2 text-2xl font-semibold">
            <ng-icon name="lucideBus" class="text-primary" />
            Buses
          </h2>
          <p hlmCardDescription>Assign a driver, conductor and route to each bus of this organization.</p>
        </div>
        <div hlmCardContent class="space-y-3">
          @if (vehiclesResource.isLoading()) {
            @for (_ of [1, 2, 3]; track $index) {
              <div class="h-16 animate-pulse rounded-lg border bg-muted/30"></div>
            }
          } @else if (vehicles().length === 0) {
            <p class="text-muted-foreground py-6 text-center text-sm">No buses registered for this organization.</p>
          } @else {
            @for (v of vehicles(); track v.vehicleId) {
              <div class="rounded-lg border p-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p class="font-semibold">{{ v.registrationNumber }}</p>
                    <p class="text-muted-foreground text-xs">
                      {{ v.vehicleType }} · {{ v.capacity }} seats · {{ v.status }}
                    </p>
                    <p class="mt-1 text-sm">
                      Driver:
                      <span class="font-medium">{{ currentDriverName(v.vehicleId) }}</span>
                    </p>
                  </div>
                  <button type="button" hlmBtn size="sm" variant="outline" (click)="toggleAssign(v.vehicleId)">
                    <ng-icon name="lucidePlus" class="mr-1 size-4" />
                    {{ openBusId() === v.vehicleId ? 'Close' : 'Assign' }}
                  </button>
                </div>

                @if (openBusId() === v.vehicleId) {
                  <div class="mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label class="flex flex-col gap-1 text-xs">
                      Driver
                      <select hlmInput class="h-9 text-sm" [(ngModel)]="driverId">
                        <option value="">Select driver…</option>
                        @for (m of drivers(); track m.userId) {
                          <option [value]="m.userId">{{ m.fullName }} ({{ m.phone }})</option>
                        }
                      </select>
                    </label>
                    <label class="flex flex-col gap-1 text-xs">
                      Conductor (optional)
                      <select hlmInput class="h-9 text-sm" [(ngModel)]="conductorId">
                        <option value="">None</option>
                        @for (m of conductors(); track m.userId) {
                          <option [value]="m.userId">{{ m.fullName }} ({{ m.phone }})</option>
                        }
                      </select>
                    </label>
                    <label class="flex flex-col gap-1 text-xs">
                      Route
                      <select hlmInput class="h-9 text-sm" [(ngModel)]="routeId">
                        <option value="">Select route…</option>
                        @for (r of routes(); track r.routeId) {
                          <option [value]="r.routeId">{{ r.code }} — {{ r.name }}</option>
                        }
                      </select>
                    </label>
                    <label class="flex flex-col gap-1 text-xs">
                      Start time
                      <input hlmInput type="datetime-local" class="h-9 text-sm" [(ngModel)]="startTime" />
                    </label>
                    <div class="sm:col-span-2 lg:col-span-4">
                      <button type="button" hlmBtn size="sm" [disabled]="!canAssign() || saving()" (click)="submitAssign(v.vehicleId)">
                        {{ saving() ? 'Assigning…' : 'Create assignment' }}
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          }
        </div>
      </section>

      <!-- Members Table -->
      <section *transloco="let t; prefix: 'operators.orgDetail.members'" hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('title') }}</h2>
          <p hlmCardDescription>{{ t('description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table
            [columns]="memberColumns"
            [data]="membersResource.value() ?? []"
            [isLoading]="membersResource.isLoading()"
            [paginationState]="{ pageIndex: 0, pageSize: 10 }"
            [pageSizeOptions]="[10, 25]"
            [enableColumnResizing]="true"
          >
            <ng-template #memberIdCell let-context>
              <div class="flex flex-col gap-0.5">
                <span class="font-medium">{{ context.row.original.fullName }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.email }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.phone }}</span>
              </div>
            </ng-template>

            <ng-template #orgRoleCell let-context>
              <span hlmBadge variant="outline">{{ translateOrgRole(context.getValue()) }}</span>
            </ng-template>

            <ng-template #activeCell let-context>
              <span
                hlmBadge
                variant="outline"
                class="gap-1.5"
                [class.text-emerald-700]="context.getValue()"
                [class.text-slate-600]="!context.getValue()"
              >
                <ng-icon [name]="context.getValue() ? 'lucideCircleCheck' : 'lucideCircleOff'" class="size-3.5" />
                {{ context.getValue() ? t('status.active') : t('status.inactive') }}
              </span>
            </ng-template>

            <ng-template #joinedAtCell let-context>
              {{ context.getValue() | date: 'mediumDate' }}
            </ng-template>
          </adm-data-table>
        </div>
      </section>

    </div>
  `,
})
export default class OrgDetail {
  private readonly _orgsService = inject(OrganizationsService);
  private readonly _vehiclesService = inject(VehiclesService);
  private readonly _routesService = inject(RoutesService);
  private readonly _assignmentsService = inject(AssignmentsService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _route = inject(ActivatedRoute);
  private readonly _transloco = inject(TranslocoService);

  protected readonly orgId = toSignal(this._route.paramMap.pipe(map((p) => p.get('orgId') ?? '')));

  protected readonly orgResource = rxResource({
    params: () => this.orgId(),
    stream: ({ params: id }) => (id ? this._orgsService.getOrganization(id) : EMPTY),
  });

  protected readonly membersResource = rxResource({
    params: () => this.orgId(),
    stream: ({ params: id }) => (id ? this._orgsService.getOrgMembers(id) : EMPTY),
  });

  protected readonly vehiclesResource = rxResource({
    params: () => this.orgId(),
    stream: ({ params: id }) => (id ? this._vehiclesService.getVehicles({ orgId: id, size: 200 }) : EMPTY),
  });

  // Routes are network-wide (not org-scoped).
  protected readonly routesResource = rxResource({
    params: () => this.orgId(),
    stream: ({ params: id }) => (id ? this._routesService.getRoutes({ size: 200 }) : EMPTY),
  });

  // Assignments are matched to this org's buses client-side.
  protected readonly assignmentsResource = rxResource({
    params: () => this.orgId(),
    stream: ({ params: id }) => (id ? this._assignmentsService.list(0, 200) : EMPTY),
  });

  protected readonly vehicles = computed(() => this.vehiclesResource.value()?.content ?? []);
  protected readonly routes = computed(() => this.routesResource.value()?.content ?? []);
  private readonly members = computed(() => this.membersResource.value() ?? []);
  protected readonly drivers = computed(() => this.members().filter((m) => m.orgRole === 'DRIVER'));
  protected readonly conductors = computed(() => this.members().filter((m) => m.orgRole === 'CONDUCTOR'));

  // Inline assignment form state.
  protected readonly openBusId = signal<string | null>(null);
  protected readonly driverId = signal('');
  protected readonly conductorId = signal('');
  protected readonly routeId = signal('');
  protected readonly startTime = signal('');
  protected readonly saving = signal(false);
  protected readonly canAssign = computed(() => !!this.driverId() && !!this.routeId() && !!this.startTime());

  /** Resolve a member id to a name (falls back to a short id). */
  protected memberName(userId: string | null | undefined): string {
    if (!userId) return '—';
    return this.members().find((m) => m.userId === userId)?.fullName ?? userId.slice(0, 8);
  }

  /** The current driver's name for a bus, from its latest assignment. */
  protected currentDriverName(vehicleId: string): string {
    const list = this.assignmentsResource.value()?.content ?? [];
    const forBus = list.filter((a) => a.vehicleId === vehicleId);
    if (forBus.length === 0) return 'Unassigned';
    const latest = forBus.reduce((a, b) => (a.startTime > b.startTime ? a : b));
    return this.memberName(latest.driverId);
  }

  protected toggleAssign(vehicleId: string): void {
    if (this.openBusId() === vehicleId) {
      this.openBusId.set(null);
      return;
    }
    this.openBusId.set(vehicleId);
    this.driverId.set('');
    this.conductorId.set('');
    this.routeId.set('');
    this.startTime.set('');
  }

  protected submitAssign(vehicleId: string): void {
    if (!this.canAssign()) return;
    this.saving.set(true);
    this._assignmentsService
      .create({
        vehicleId,
        driverId: this.driverId(),
        conductorId: this.conductorId() || null,
        routeId: this.routeId(),
        startTime: new Date(this.startTime()).toISOString(),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success('Assignment created');
          this.saving.set(false);
          this.openBusId.set(null);
          this.assignmentsResource.reload();
        },
        error: () => {
          toast.error('Could not create assignment');
          this.saving.set(false);
        },
      });
  }

  protected readonly memberIdCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OrgMember, string>>>('memberIdCell');
  protected readonly orgRoleCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OrgMember, string>>>('orgRoleCell');
  protected readonly activeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OrgMember, boolean>>>('activeCell');
  protected readonly joinedAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OrgMember, string>>>('joinedAtCell');

  protected readonly memberColumns: ColumnDef<DataTableFeatures, OrgMember>[] = [
    {
      id: 'fullName',
      accessorKey: 'fullName',
      header: translateSignal('orgDetail.members.columns.userId'),
      cell: () => this.memberIdCell(),
    },
    {
      id: 'orgRole',
      accessorKey: 'orgRole',
      header: translateSignal('orgDetail.members.columns.orgRole'),
      cell: () => this.orgRoleCell(),
    },
    {
      id: 'active',
      accessorKey: 'active',
      header: translateSignal('orgDetail.members.columns.active'),
      cell: () => this.activeCell(),
    },
    {
      id: 'joinedAt',
      accessorKey: 'joinedAt',
      header: translateSignal('orgDetail.members.columns.joinedAt'),
      cell: () => this.joinedAtCell(),
    },
    {
      id: 'actions',
      enableHiding: false,
      enableResizing: false,
      size: 40,
      cell: () =>
        flexRenderComponent(MemberActionDropdown, {
          inputs: {
            orgId: this.orgId() ?? '',
            onSuccess: () => this.membersResource.reload(),
          },
        }),
    },
  ];

  protected addOperator(): void {
    const orgId = this.orgId();
    if (!orgId) return;

    const dialogRef = this._dialogService.open(OperatorForm, {
      context: { orgId },
      autoFocus: false,
      contentClass: 'sm:min-w-lg',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) this.membersResource.reload();
    });
  }

  protected addMember(): void {
    const orgId = this.orgId();
    if (!orgId) return;

    const dialogRef = this._dialogService.open(MemberForm, {
      context: { orgId },
      autoFocus: false,
      contentClass: 'sm:min-w-lg',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) this.membersResource.reload();
    });
  }

  protected translateOrgType(type: string): string {
    return this._transloco.translate(`operators.orgTypes.${type}`);
  }

  protected translateOrgRole(role: string): string {
    return this._transloco.translate(`operators.orgRoles.${role}`);
  }
}
