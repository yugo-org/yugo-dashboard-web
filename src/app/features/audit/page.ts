import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_ROUTES, YUGO_STOPS, YUGO_USERS } from '@core/mock/yugo-ops-data';
import { YugoScopeService } from '@core/services/yugo-scope-service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideCircleCheck, lucideCircleX, lucideFileSearch } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface AuditRow {
  id: string;
  event: string;
  user: string;
  route: string;
  boarded: string;
  alighted: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

@Component({
  selector: 'yugo-audit-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideCircleAlert, lucideCircleCheck, lucideCircleX, lucideFileSearch })],
  template: `
    <div *transloco="let t; prefix: 'audit.page'" class="@container/main flex flex-1 flex-col gap-6">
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
        <adm-metric-card [title]="t('metrics.auditEvents.title')" value="{{ rows().length }}" [description]="t('metrics.auditEvents.description')" icon="lucideFileSearch" [tooltip]="t('metrics.auditEvents.tooltip')" trendValue="+5%" [trendUp]="true" [chartData]="[1, 2, 3, 4, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.completedEvents.title')" value="{{ completedCount() }}" [description]="t('metrics.completedEvents.description')" icon="lucideCircleCheck" [tooltip]="t('metrics.completedEvents.tooltip')" trendValue="+7%" [trendUp]="true" [chartData]="[1, 1, 2, 2, 3, 3]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.pendingReview.title')" value="{{ pendingCount() }}" [description]="t('metrics.pendingReview.description')" icon="lucideCircleAlert" [tooltip]="t('metrics.pendingReview.tooltip')" trendValue="-2%" [trendUp]="false" [chartData]="[4, 3, 3, 2, 2, 1]" chartColor="hsl(var(--destructive))" />
        <adm-metric-card [title]="t('metrics.failedEvents.title')" value="{{ failedCount() }}" [description]="t('metrics.failedEvents.description')" icon="lucideCircleX" [tooltip]="t('metrics.failedEvents.tooltip')" trendValue="-1%" [trendUp]="false" [chartData]="[2, 2, 2, 1, 1, 1]" chartColor="hsl(var(--destructive))" />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
            <ng-template #eventCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.event }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.user }}</span>
              </div>
            </ng-template>
            <ng-template #statusCell let-context>
              <span hlmBadge variant="outline" [class.text-green-700]="context.getValue() === 'COMPLETED'" [class.text-amber-700]="context.getValue() === 'PENDING'" [class.text-destructive]="context.getValue() === 'FAILED'">
                {{ context.getValue() }}
              </span>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class AuditPage {
  private readonly _scope = inject(YugoScopeService);
  protected readonly eventCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, AuditRow, string>>>('eventCell');
  protected readonly statusCell = viewChild.required<TemplateRef<CellContext<DataTableFeatures, AuditRow, AuditRow['status']>>>('statusCell');
  protected readonly rows = computed<AuditRow[]>(() =>
    this._scope.trips().map((trip) => ({
      id: trip.id,
      event: trip.id,
      user: YUGO_USERS.find((user) => user.id === trip.userId)?.name ?? trip.userId,
      route: YUGO_ROUTES.find((route) => route.id === trip.routeId)?.name ?? `Route ${trip.routeId}`,
      boarded: YUGO_STOPS.find((stop) => stop.id === trip.boardStopId)?.name ?? `Stop ${trip.boardStopId}`,
      alighted: YUGO_STOPS.find((stop) => stop.id === trip.alightStopId)?.name ?? `Stop ${trip.alightStopId}`,
      status: trip.status,
    })),
  );
  protected readonly columns: ColumnDef<DataTableFeatures, AuditRow>[] = [
    { id: 'event', accessorKey: 'event', header: translateSignal('audit.page.table.columns.event'), cell: () => this.eventCell() },
    { id: 'route', accessorKey: 'route', header: translateSignal('audit.page.table.columns.route') },
    { id: 'boarded', accessorKey: 'boarded', header: translateSignal('audit.page.table.columns.boarded') },
    { id: 'alighted', accessorKey: 'alighted', header: translateSignal('audit.page.table.columns.alighted') },
    { id: 'status', accessorKey: 'status', header: translateSignal('audit.page.table.columns.status'), cell: () => this.statusCell() },
  ];
  protected readonly completedCount = computed(() => this._scope.trips().filter((trip) => trip.status === 'COMPLETED').length);
  protected readonly pendingCount = computed(() => this._scope.trips().filter((trip) => trip.status === 'PENDING').length);
  protected readonly failedCount = computed(() => this._scope.trips().filter((trip) => trip.status === 'FAILED').length);
}
