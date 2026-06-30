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
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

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
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBusFront, lucideClipboardCheck, lucideUserRoundCheck, lucideUsers })],
  template: `
    <div *transloco="let t; prefix: 'conductors.page'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card [title]="t('metrics.conductors.title')" value="{{ rows().length }}" [description]="t('metrics.conductors.description')" icon="lucideUsers" [tooltip]="t('metrics.conductors.tooltip')" trendValue="+4%" [trendUp]="true" [chartData]="[1, 1, 1, 2, 2, 2]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.tripsHandled.title')" value="{{ scopeTrips() }}" [description]="t('metrics.tripsHandled.description')" icon="lucideBusFront" [tooltip]="t('metrics.tripsHandled.tooltip')" trendValue="+8%" [trendUp]="true" [chartData]="[2, 3, 4, 5, 5, 6]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.completedTrips.title')" value="{{ completedTrips() }}" [description]="t('metrics.completedTrips.description')" icon="lucideClipboardCheck" [tooltip]="t('metrics.completedTrips.tooltip')" trendValue="+6%" [trendUp]="true" [chartData]="[1, 2, 3, 4, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.pendingTrips.title')" value="{{ pendingTrips() }}" [description]="t('metrics.pendingTrips.description')" icon="lucideUserRoundCheck" [tooltip]="t('metrics.pendingTrips.tooltip')" trendValue="-3%" [trendUp]="false" [chartData]="[3, 2, 2, 1, 1, 1]" chartColor="hsl(var(--destructive))" />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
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
