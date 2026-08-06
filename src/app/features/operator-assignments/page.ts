import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthService } from '@core/auth/auth-service';
import { AssignmentsService } from '@core/services/assignments.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideUsers } from '@ng-icons/lucide';
import { OrganizationsService } from '../operators/service/organizations.service';
import { VehiclesService } from '../fleet/service/vehicles.service';
import { RoutesService } from '../routes-stops/service/routes.service';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { EMPTY, map } from 'rxjs';

@Component({
  selector: 'yugo-operator-assignments-page',
  standalone: true,
  imports: [DatePipe, FormsModule, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmInput, HlmSpinnerImports],
  providers: [provideIcons({ lucidePlus, lucideUsers })],
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-6 p-4">
      <div>
        <p class="text-primary text-[11px] font-bold tracking-[0.14em] uppercase">Operations</p>
        <h1 class="text-xl font-bold">Operator Assignments</h1>
        <p class="text-muted-foreground text-sm">Assign a driver (and optional conductor) to a vehicle + route for a time window.</p>
      </div>

      @if (canManage()) {
        <div class="bg-card rounded-lg border p-4">
          <h2 class="mb-3 text-sm font-semibold">New assignment</h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label class="flex flex-col gap-1 text-xs">
              Organization
              <select hlmInput class="h-9 text-sm" [(ngModel)]="orgId" (ngModelChange)="onOrgChange()">
                <option value="">Select org…</option>
                @for (o of orgsResource.value() ?? []; track o.id) {
                  <option [value]="o.id">{{ o.name }}</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1 text-xs">
              Driver
              <select hlmInput class="h-9 text-sm" [(ngModel)]="driverId" [disabled]="!orgId">
                <option value="">Select driver…</option>
                @for (m of drivers(); track m.userId) {
                  <option [value]="m.userId">{{ m.fullName }} ({{ m.phone }})</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1 text-xs">
              Conductor (optional)
              <select hlmInput class="h-9 text-sm" [(ngModel)]="conductorId" [disabled]="!orgId">
                <option value="">None</option>
                @for (m of conductors(); track m.userId) {
                  <option [value]="m.userId">{{ m.fullName }} ({{ m.phone }})</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1 text-xs">
              Vehicle
              <select hlmInput class="h-9 text-sm" [(ngModel)]="vehicleId">
                <option value="">Select vehicle…</option>
                @for (v of vehiclesResource.value() ?? []; track v.vehicleId) {
                  <option [value]="v.vehicleId">{{ v.registrationNumber }}</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1 text-xs">
              Route
              <select hlmInput class="h-9 text-sm" [(ngModel)]="routeId">
                <option value="">Select route…</option>
                @for (r of routesResource.value() ?? []; track r.routeId) {
                  <option [value]="r.routeId">{{ r.code }} — {{ r.name }}</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1 text-xs">
              Start time
              <input hlmInput type="datetime-local" class="h-9 text-sm" [(ngModel)]="startTime" />
            </label>

            <label class="flex flex-col gap-1 text-xs">
              End time (optional)
              <input hlmInput type="datetime-local" class="h-9 text-sm" [(ngModel)]="endTime" />
            </label>

            <label class="flex flex-col gap-1 text-xs sm:col-span-2">
              Notes (optional)
              <input hlmInput class="h-9 text-sm" placeholder="e.g. morning shift" [(ngModel)]="notes" />
            </label>
          </div>

          <button hlmBtn size="sm" class="mt-4" [disabled]="!canSubmit() || saving()" (click)="create()">
            <ng-icon name="lucidePlus" class="mr-1.5 size-4" />
            {{ saving() ? 'Creating…' : 'Create assignment' }}
          </button>
        </div>
      }

      <div class="bg-card overflow-hidden rounded-lg border">
        <div class="flex items-center justify-between border-b px-4 py-3">
          <h2 class="text-sm font-semibold">Assignments</h2>
          @if (assignmentsResource.isLoading()) { <hlm-spinner class="size-4" /> }
        </div>
        <table class="w-full text-sm">
          <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
            <tr>
              <th class="px-4 py-2">Route</th>
              <th class="px-4 py-2">Vehicle</th>
              <th class="px-4 py-2">Driver</th>
              <th class="px-4 py-2">Conductor</th>
              <th class="px-4 py-2">Start</th>
              <th class="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (a of assignmentsResource.value()?.content ?? []; track a.assignmentId) {
              <tr class="border-t">
                <td class="px-4 py-2 font-medium">{{ routeLabel(a.routeId) }}</td>
                <td class="text-muted-foreground px-4 py-2">{{ vehicleLabel(a.vehicleId) }}</td>
                <td class="text-muted-foreground px-4 py-2">{{ shortId(a.driverId) }}</td>
                <td class="text-muted-foreground px-4 py-2">{{ a.conductorId ? shortId(a.conductorId) : '—' }}</td>
                <td class="text-muted-foreground px-4 py-2">{{ a.startTime | date: 'short' }}</td>
                <td class="px-4 py-2"><span hlmBadge variant="outline">{{ a.status }}</span></td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-muted-foreground px-4 py-8 text-center text-sm">No assignments yet.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export default class OperatorAssignmentsPage {
  private readonly _assignments = inject(AssignmentsService);
  private readonly _orgs = inject(OrganizationsService);
  private readonly _vehicles = inject(VehiclesService);
  private readonly _routes = inject(RoutesService);
  private readonly _auth = inject(AuthService);

  protected orgId = '';
  protected driverId = '';
  protected conductorId = '';
  protected vehicleId = '';
  protected routeId = '';
  protected startTime = '';
  protected endTime = '';
  protected notes = '';
  protected readonly saving = signal(false);
  protected readonly selectedOrg = signal('');

  protected readonly canManage = computed(() => {
    const role = this._auth.currentUser()?.role;
    return role === 'ADMIN' || role === 'ORG_OWNER' || role === 'ORG_MANAGER';
  });

  protected readonly orgsResource = rxResource({
    stream: () => this._orgs.getOrganizations({ page: 0, size: 200 }).pipe(map((r) => r.content)),
  });
  protected readonly vehiclesResource = rxResource({
    stream: () => this._vehicles.getVehicles({ page: 0, size: 200 }).pipe(map((r) => r.content)),
  });
  protected readonly routesResource = rxResource({
    stream: () => this._routes.getRoutes({ page: 0, size: 200 }).pipe(map((r) => r.content)),
  });
  protected readonly membersResource = rxResource({
    params: () => this.selectedOrg(),
    stream: ({ params: orgId }) => (orgId ? this._orgs.getOrgMembers(orgId) : EMPTY),
  });
  protected readonly assignmentsResource = rxResource({
    stream: () => this._assignments.list(0, 100),
  });

  protected readonly drivers = computed(() => (this.membersResource.value() ?? []).filter((m) => m.orgRole === 'DRIVER'));
  protected readonly conductors = computed(() => (this.membersResource.value() ?? []).filter((m) => m.orgRole === 'CONDUCTOR'));

  protected readonly canSubmit = computed(() => !!this.driverId && !!this.vehicleId && !!this.routeId && !!this.startTime);

  protected onOrgChange(): void {
    this.selectedOrg.set(this.orgId);
    this.driverId = '';
    this.conductorId = '';
  }

  protected routeLabel(id: string): string {
    return (this.routesResource.value() ?? []).find((r) => r.routeId === id)?.code ?? this.shortId(id);
  }
  protected vehicleLabel(id: string): string {
    return (this.vehiclesResource.value() ?? []).find((v) => v.vehicleId === id)?.registrationNumber ?? this.shortId(id);
  }
  protected shortId(id: string): string {
    return id ? id.slice(0, 8) : '—';
  }

  protected create(): void {
    if (!this.canSubmit()) return;
    this.saving.set(true);
    this._assignments
      .create({
        driverId: this.driverId,
        conductorId: this.conductorId || null,
        vehicleId: this.vehicleId,
        routeId: this.routeId,
        startTime: new Date(this.startTime).toISOString(),
        endTime: this.endTime ? new Date(this.endTime).toISOString() : null,
        notes: this.notes || undefined,
      })
      .subscribe({
        next: () => {
          toast.success('Assignment created');
          this.driverId = this.conductorId = this.vehicleId = this.routeId = '';
          this.startTime = this.endTime = this.notes = '';
          this.saving.set(false);
          this.assignmentsResource.reload();
        },
        error: () => {
          toast.error('Could not create assignment.');
          this.saving.set(false);
        },
      });
  }
}
