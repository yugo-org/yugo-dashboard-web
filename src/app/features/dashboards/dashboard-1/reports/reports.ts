import { Component, TemplateRef, computed, viewChild } from '@angular/core';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { YUGO_OPERATORS, YUGO_ROUTES, YUGO_TRANSACTIONS, YUGO_TRIPS } from '@core/mock/yugo-ops-data';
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
  selector: 'adm-dashboard1-reports',
  imports: [HlmCardImports, HlmBadgeImports, DataTable, TranslocoModule],
  template: `
    <div *transloco="let t; prefix: 'dashboard1.adminReports'" class="@container/main flex flex-col gap-4">
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('operationsRollup.title') }}</h1>
            <p hlmCardDescription>{{ t('operationsRollup.description') }}</p>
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
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('financeSummary.title') }}</h1>
            <p hlmCardDescription>{{ t('financeSummary.description') }}</p>
          </header>
          <main hlmCardContent class="space-y-4">
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('financeSummary.transactionVolume') }}</p>
              <p class="mt-2 text-3xl font-semibold">NPR {{ transactionVolume() }}</p>
            </div>
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('financeSummary.tripFareRevenue') }}</p>
              <p class="mt-2 text-3xl font-semibold">NPR {{ tripRevenue() }}</p>
            </div>
          </main>
        </section>

        <section hlmCard>
          <header hlmCardHeader>
            <h1 hlmCardTitle class="text-lg font-semibold">{{ t('exceptionFlags.title') }}</h1>
            <p hlmCardDescription>{{ t('exceptionFlags.description') }}</p>
          </header>
          <main hlmCardContent class="space-y-4">
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('exceptionFlags.pendingTrips') }}</p>
              <p class="mt-2 text-3xl font-semibold">{{ pendingTrips() }}</p>
            </div>
            <div class="rounded-lg border p-4">
              <p class="text-muted-foreground text-sm">{{ t('exceptionFlags.failedTrips') }}</p>
              <p class="mt-2 text-3xl font-semibold">{{ failedTrips() }}</p>
            </div>
          </main>
        </section>
      </div>
    </div>
  `,
})
export class ReportsDashboard {
  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, ReportRow, string>>>('statusCell');

  protected readonly rows = computed<ReportRow[]>(() => [
    { id: 'users', module: 'Users', records: `${YUGO_OPERATORS.length + YUGO_TRIPS.length}`, owner: 'Admin', status: 'Live' },
    { id: 'routes', module: 'Routes', records: `${YUGO_ROUTES.length}`, owner: 'Operations', status: 'Live' },
    { id: 'transactions', module: 'Transactions', records: `${YUGO_TRANSACTIONS.length}`, owner: 'Finance', status: 'Live' },
    { id: 'audit', module: 'Audit', records: `${YUGO_TRIPS.length}`, owner: 'Compliance', status: 'Live' },
  ]);

  protected readonly columns: ColumnDef<DataTableFeatures, ReportRow>[] = [
    { id: 'module', accessorKey: 'module', header: translateSignal('dashboard1.adminReports.table.columns.module') },
    { id: 'records', accessorKey: 'records', header: translateSignal('dashboard1.adminReports.table.columns.records') },
    { id: 'owner', accessorKey: 'owner', header: translateSignal('dashboard1.adminReports.table.columns.owner') },
    { id: 'status', accessorKey: 'status', header: translateSignal('dashboard1.adminReports.table.columns.status'), cell: () => this.statusCell() },
  ];

  protected readonly transactionVolume = computed(() =>
    YUGO_TRANSACTIONS.reduce((sum, transaction) => sum + transaction.amountNpr, 0),
  );
  protected readonly tripRevenue = computed(() => YUGO_TRIPS.reduce((sum, trip) => sum + trip.fare, 0));
  protected readonly pendingTrips = computed(() => YUGO_TRIPS.filter((trip) => trip.status === 'PENDING').length);
  protected readonly failedTrips = computed(() => YUGO_TRIPS.filter((trip) => trip.status === 'FAILED').length);
}
