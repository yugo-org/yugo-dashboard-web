import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';

interface ReportRow {
  id: string;
  module: string;
  records: string;
  owner: string;
  status: string;
}

@Component({
  selector: 'adm-operator-dashboard-reports',
  imports: [HlmCardImports, HlmBadgeImports, DataTable, TranslocoModule],
  template: `
    <div *transloco="let t; prefix: 'dashboard2.operatorReports'" class="@container/main flex flex-col gap-4">
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('operatorRollup.title') }}</h1>
            <p hlmCardDescription>{{ t('operatorRollup.description') }}</p>
          </header>
          <main hlmCardContent>
            <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5]">
              <ng-template #statusCell let-context>
                <span hlmBadge variant="outline" class="text-primary">{{ context.getValue() }}</span>
              </ng-template>
            </adm-data-table>
          </main>
        </section>

        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('revenueSummary.title') }}</h1>
            <p hlmCardDescription>{{ t('revenueSummary.description') }}</p>
          </header>
          <main hlmCardContent class="space-y-4">
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('revenueSummary.transactionVolume') }}</p>
              <p class="mt-2 text-3xl font-semibold">NPR {{ transactionVolume() }}</p>
            </div>
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('revenueSummary.tripFareRevenue') }}</p>
              <p class="mt-2 text-3xl font-semibold">NPR {{ tripRevenue() }}</p>
            </div>
          </main>
        </section>

        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('operationalFlags.title') }}</h1>
            <p hlmCardDescription>{{ t('operationalFlags.description') }}</p>
          </header>
          <main hlmCardContent class="space-y-4">
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('operationalFlags.pendingTrips') }}</p>
              <p class="mt-2 text-3xl font-semibold">{{ pendingTrips() }}</p>
            </div>
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('operationalFlags.failedTrips') }}</p>
              <p class="mt-2 text-3xl font-semibold">{{ failedTrips() }}</p>
            </div>
          </main>
        </section>
      </div>
    </div>
  `,
})
export class OperatorReportsDashboard {
  private readonly _scope = inject(YugoScopeService);

  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, ReportRow, string>>>('statusCell');

  protected readonly rows = computed<ReportRow[]>(() => [
    { id: 'routes', module: 'Routes', records: `${this._scope.routes().length}`, owner: 'Operator', status: 'Live' },
    { id: 'transactions', module: 'Transactions', records: `${this._scope.transactions().length}`, owner: 'Finance', status: 'Live' },
    { id: 'fleet', module: 'Fleet', records: `${this._scope.buses().length}`, owner: 'Operations', status: 'Live' },
    { id: 'audit', module: 'Audit', records: `${this._scope.trips().length}`, owner: 'Compliance', status: 'Live' },
  ]);

  protected readonly columns: ColumnDef<DataTableFeatures, ReportRow>[] = [
    { id: 'module', accessorKey: 'module', header: translateSignal('dashboard2.operatorReports.table.columns.module') },
    { id: 'records', accessorKey: 'records', header: translateSignal('dashboard2.operatorReports.table.columns.records') },
    { id: 'owner', accessorKey: 'owner', header: translateSignal('dashboard2.operatorReports.table.columns.owner') },
    { id: 'status', accessorKey: 'status', header: translateSignal('dashboard2.operatorReports.table.columns.status'), cell: () => this.statusCell() },
  ];

  protected readonly transactionVolume = computed(() =>
    this._scope.transactions().reduce((sum, transaction) => sum + transaction.amountNpr, 0),
  );
  protected readonly tripRevenue = computed(() => this._scope.trips().reduce((sum, trip) => sum + trip.fare, 0));
  protected readonly pendingTrips = computed(() => this._scope.trips().filter((trip) => trip.status === 'PENDING').length);
  protected readonly failedTrips = computed(() => this._scope.trips().filter((trip) => trip.status === 'FAILED').length);
}
