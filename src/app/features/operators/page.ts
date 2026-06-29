import { Component, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { YUGO_OPERATORS, YUGO_ROUTES } from '@core/mock/yugo-ops-data';
import { TranslocoModule, TranslocoService, translateSignal } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideCircleAlert, lucideCircleCheck, lucideMapPinned, lucidePhone } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { CellContext, ColumnDef } from '@tanstack/angular-table';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface OperatorRow {
  id: string;
  operator: string;
  contact: string;
  phone: string;
  email: string;
  routes: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
}

@Component({
  selector: 'yugo-operators-page',
  imports: [RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, OverviewMetricCard, DataTable, TranslocoModule],
  providers: [provideIcons({ lucideBuilding2, lucideCircleAlert, lucideCircleCheck, lucideMapPinned, lucidePhone })],
  template: `
    <div *transloco="let t; prefix: 'page'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ rows().length }} {{ t('countLabel') }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card [title]="t('metrics.totalOperators.title')" value="{{ rows().length }}" [description]="t('metrics.totalOperators.description')" icon="lucideBuilding2" [tooltip]="t('metrics.totalOperators.tooltip')" trendValue="+9%" [trendUp]="true" [chartData]="[2, 2, 3, 3, 4, 5]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.activeOperators.title')" value="{{ activeCount() }}" [description]="t('metrics.activeOperators.description')" icon="lucideCircleCheck" [tooltip]="t('metrics.activeOperators.tooltip')" trendValue="+4%" [trendUp]="true" [chartData]="[1, 1, 2, 2, 3, 3]" chartColor="hsl(var(--primary))" />
        <adm-metric-card [title]="t('metrics.pendingOnboarding.title')" value="{{ pendingCount() }}" [description]="t('metrics.pendingOnboarding.description')" icon="lucideCircleAlert" [tooltip]="t('metrics.pendingOnboarding.tooltip')" trendValue="-1%" [trendUp]="false" [chartData]="[4, 3, 3, 2, 2, 1]" chartColor="hsl(var(--destructive))" />
        <adm-metric-card [title]="t('metrics.linkedRoutes.title')" value="{{ YUGO_ROUTES.length }}" [description]="t('metrics.linkedRoutes.description')" icon="lucideMapPinned" [tooltip]="t('metrics.linkedRoutes.tooltip')" trendValue="+7%" [trendUp]="true" [chartData]="[1, 2, 2, 3, 4, 5]" chartColor="hsl(var(--primary))" />
      </div>

      <div class="grid gap-6 xl:grid-cols-[1.7fr_minmax(0,1fr)]">
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
            <p hlmCardDescription>{{ t('table.description') }}</p>
          </div>
          <div hlmCardContent>
            <adm-data-table [columns]="columns" [data]="rows()" [paginationState]="{ pageIndex: 0, pageSize: 5 }" [pageSizeOptions]="[5, 10, 25]" [enableColumnResizing]="true">
              <ng-template #operatorCell let-context>
                <div class="flex flex-col gap-1">
                  <span class="font-medium">{{ context.row.original.operator }}</span>
                  <span class="text-muted-foreground text-xs">{{ context.row.original.email }}</span>
                </div>
              </ng-template>
              <ng-template #contactCell let-context>
                <div class="flex flex-col gap-1">
                  <span>{{ context.row.original.contact }}</span>
                  <span class="text-muted-foreground text-xs">{{ context.row.original.phone }}</span>
                </div>
              </ng-template>
              <ng-template #statusCell let-context>
                <span hlmBadge variant="outline" [class.text-green-700]="context.getValue() === 'ACTIVE'" [class.text-amber-700]="context.getValue() === 'PENDING'" [class.text-slate-700]="context.getValue() === 'SUSPENDED'">
                  {{ translateStatus(context.getValue()) }}
                </span>
              </ng-template>
            </adm-data-table>
          </div>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle class="text-xl font-semibold">{{ t('contacts.title') }}</h2>
            <p hlmCardDescription>{{ t('contacts.description') }}</p>
          </div>
          <div hlmCardContent class="space-y-4">
            @for (row of rows(); track row.id) {
              <div class="flex items-start gap-3 rounded-lg border p-4">
                <div class="bg-primary/10 text-primary rounded-md p-2">
                  <ng-icon name="lucidePhone" />
                </div>
                <div class="min-w-0">
                  <p class="font-medium">{{ row.contact }}</p>
                  <p class="text-muted-foreground text-sm">{{ row.operator }}</p>
                  <p class="text-muted-foreground text-sm">{{ row.phone }}</p>
                </div>
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
})
export default class OperatorsPage {
  private readonly _transloco = inject(TranslocoService);

  protected readonly YUGO_ROUTES = YUGO_ROUTES;
  protected readonly operatorCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OperatorRow, string>>>('operatorCell');
  protected readonly contactCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OperatorRow, string>>>('contactCell');
  protected readonly statusCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, OperatorRow, OperatorRow['status']>>>('statusCell');

  protected readonly rows = computed<OperatorRow[]>(() =>
    YUGO_OPERATORS.map((operator) => ({
      id: operator.id,
      operator: operator.orgName,
      contact: operator.contactPerson,
      phone: operator.phone,
      email: operator.email,
      routes: `${YUGO_ROUTES.filter((route) => route.operatorId === operator.id).length}`,
      status: operator.status,
    })),
  );

  protected readonly columns: ColumnDef<DataTableFeatures, OperatorRow>[] = [
    { id: 'operator', accessorKey: 'operator', header: translateSignal('page.table.columns.operator'), cell: () => this.operatorCell() },
    { id: 'contact', accessorKey: 'contact', header: translateSignal('page.table.columns.contact'), cell: () => this.contactCell() },
    { id: 'routes', accessorKey: 'routes', header: translateSignal('page.table.columns.routes') },
    { id: 'status', accessorKey: 'status', header: translateSignal('page.table.columns.status'), cell: () => this.statusCell() },
  ];

  protected readonly activeCount = computed(() => YUGO_OPERATORS.filter((operator) => operator.status === 'ACTIVE').length);
  protected readonly pendingCount = computed(() => YUGO_OPERATORS.filter((operator) => operator.status === 'PENDING').length);

  protected translateStatus(status: OperatorRow['status']): string {
    return this._transloco.translate(`status.${status}`, {}, 'operators');
  }
}
