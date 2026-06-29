import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService, translateSignal } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucidePlus } from '@ng-icons/lucide';
import { DataTable } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import { Organization } from '@shared/models/organization';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { CellContext, ColumnDef, PaginationState, SortingState } from '@tanstack/angular-table';
import { rxResource } from '@angular/core/rxjs-interop';
import { OverviewMetricCard } from '../../dashboards/dashboard-1/overview/components/metric-card';
import { OrgForm } from '../components/form/org-form';
import { OrganizationsService } from '../service/organizations.service';
import { DataTableStateChangeEvent } from '@shared/datatable/table/data-table';

@Component({
  selector: 'adm-organizations',
  imports: [
    RouterLink,
    NgIcon,
    DatePipe,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    DataTable,
    TranslocoModule,
    OverviewMetricCard,
  ],
  providers: [
    provideIcons({ lucideBuilding2, lucidePlus }),
  ],
  template: `
    <div *transloco="let t; prefix: 'operators.organizations'" class="@container/main flex flex-1 flex-col gap-6">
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
            <span hlmBadge variant="outline">{{ orgsResource.value()?.totalElements ?? 0 }} {{ t('countLabel') }}</span>
            <button type="button" hlmBtn (click)="createOrg()">
              <ng-icon name="lucidePlus" />
              {{ t('createBtn') }}
            </button>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <adm-metric-card
          [title]="t('metrics.totalOrgs.title')"
          [value]="(orgsResource.value()?.totalElements ?? 0).toString()"
          [description]="t('metrics.totalOrgs.description')"
          icon="lucideBuilding2"
          [tooltip]="t('metrics.totalOrgs.tooltip')"
          trendValue="+0%"
          [trendUp]="true"
          [chartData]="[1, 1, 2, 2, 3, 3]"
          chartColor="hsl(var(--primary))"
        />
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
          <p hlmCardDescription>{{ t('table.description') }}</p>
        </div>
        <div hlmCardContent>
          <adm-data-table
            mode="server"
            [columns]="columns"
            [data]="orgsResource.value()?.content ?? []"
            [totalElements]="orgsResource.value()?.totalElements ?? 0"
            [isLoading]="orgsResource.isLoading()"
            [paginationState]="pagination()"
            [sortingState]="sorting()"
            [pageSizeOptions]="[10, 25, 50]"
            [enableColumnResizing]="true"
            (stateChange)="handleStateChange($event)"
          >
            <ng-template #nameCell let-context>
              <div class="flex flex-col gap-1">
                <span class="font-medium">{{ context.row.original.name }}</span>
                <span class="text-muted-foreground text-xs">{{ context.row.original.regNumber }}</span>
              </div>
            </ng-template>

            <ng-template #typeCell let-context>
              <span hlmBadge variant="outline" class="text-primary">
                {{ translateOrgType(context.getValue()) }}
              </span>
            </ng-template>

            <ng-template #createdAtCell let-context>
              {{ context.getValue() | date: 'mediumDate' }}
            </ng-template>

            <ng-template #actionsCell let-context>
              <a [routerLink]="['/operators', context.row.original.id]" hlmBtn size="sm" variant="outline">
                {{ t('table.viewBtn') }}
              </a>
            </ng-template>
          </adm-data-table>
        </div>
      </section>
    </div>
  `,
})
export default class Organizations {
  private readonly _orgsService = inject(OrganizationsService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _transloco = inject(TranslocoService);

  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 10 });
  protected readonly sorting = signal<SortingState>([]);

  protected readonly nameCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Organization, string>>>('nameCell');
  protected readonly typeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Organization, string>>>('typeCell');
  protected readonly createdAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Organization, string>>>('createdAtCell');
  protected readonly actionsCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, Organization, unknown>>>('actionsCell');

  protected readonly orgsResource = rxResource({
    params: () => this.pagination(),
    stream: ({ params }) =>
      this._orgsService.getOrganizations({
        page: params.pageIndex,
        size: params.pageSize,
      }),
  });

  protected readonly columns: ColumnDef<DataTableFeatures, Organization>[] = [
    {
      id: 'name',
      accessorKey: 'name',
      header: translateSignal('organizations.table.columns.name'),
      cell: () => this.nameCell(),
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: translateSignal('organizations.table.columns.type'),
      cell: () => this.typeCell(),
    },
    {
      id: 'phone',
      accessorKey: 'phone',
      header: translateSignal('organizations.table.columns.phone'),
    },
    {
      id: 'address',
      accessorKey: 'address',
      header: translateSignal('organizations.table.columns.address'),
    },
    {
      id: 'createdAt',
      accessorKey: 'createdAt',
      header: translateSignal('organizations.table.columns.createdAt'),
      cell: () => this.createdAtCell(),
    },
    {
      id: 'actions',
      enableHiding: false,
      enableResizing: false,
      size: 80,
      cell: () => this.actionsCell(),
    },
  ];

  protected createOrg(): void {
    const dialogRef = this._dialogService.open(OrgForm, {
      autoFocus: false,
      contentClass: 'sm:min-w-lg',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) this.orgsResource.reload();
    });
  }

  protected handleStateChange(event: DataTableStateChangeEvent): void {
    this.pagination.set(event.pagination);
    this.sorting.set(event.sorting);
  }

  protected translateOrgType(type: string): string {
    return this._transloco.translate(`operators.orgTypes.${type}`);
  }
}
