import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YugoScopeService } from '@core/services/yugo-scope.service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBusFront, lucideClipboardCheck, lucideUserRoundCheck, lucideUsers } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';

interface ConductorRow {
  id: string;
  conductor: string;
  phone: string;
  trips: string;
  completed: string;
  pending: string;
}

@Component({
  selector: 'yugo-conductors-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBusFront, lucideClipboardCheck, lucideUserRoundCheck, lucideUsers })],
  template: `
    <div *transloco="let t; prefix: 'conductors.page'" class="@container/main flex flex-1 flex-col gap-6">
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>

      <div class="grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ rows().length }}</p>
          <p class="text-muted-foreground text-sm">{{ t('metrics.conductors.title') }}</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ scopeTrips() }}</p>
          <p class="text-muted-foreground text-sm">{{ t('metrics.tripsHandled.title') }}</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ completedTrips() }}</p>
          <p class="text-muted-foreground text-sm">{{ t('metrics.completedTrips.title') }}</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ pendingTrips() }}</p>
          <p class="text-muted-foreground text-sm">{{ t('metrics.pendingTrips.title') }}</p>
        </div>
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #conductorCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.conductor }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.phone }}</span>
              </div>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class ConductorsPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly conductorCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, ConductorRow, string>>>('conductorCell');
  protected readonly rows = computed<ConductorRow[]>(() =>
    this._scope.conductors().map((conductor) => ({
      id: conductor.id,
      conductor: conductor.name,
      phone: conductor.phone,
      trips: `${this._scope.trips().filter((trip) => trip.conductorId === conductor.id).length}`,
      completed: `${this._scope.trips().filter((trip) => trip.conductorId === conductor.id && trip.status === 'COMPLETED').length}`,
      pending: `${this._scope.trips().filter((trip) => trip.conductorId === conductor.id && trip.status === 'PENDING').length}`,
    })),
  );
  protected readonly columns: ColumnDef<DataTableFeatures, ConductorRow>[] = [
    { id: 'conductor', accessorKey: 'conductor', header: translateSignal('conductors.page.table.columns.conductor'), cell: () => this.conductorCell() },
    { id: 'trips', accessorKey: 'trips', header: translateSignal('conductors.page.table.columns.trips') },
    { id: 'completed', accessorKey: 'completed', header: translateSignal('conductors.page.table.columns.completed') },
    { id: 'pending', accessorKey: 'pending', header: translateSignal('conductors.page.table.columns.pending') },
  ];
  protected readonly scopeTrips = computed(() => this._scope.trips().length);
  protected readonly completedTrips = computed(() => this._scope.trips().filter((trip) => trip.status === 'COMPLETED').length);
  protected readonly pendingTrips = computed(() => this._scope.trips().filter((trip) => trip.status === 'PENDING').length);
}
