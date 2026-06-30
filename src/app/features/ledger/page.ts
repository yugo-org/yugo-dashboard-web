import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { AuthRole } from '@core/auth/auth.models';
import { WalletsService } from '@core/services/wallets.service';
import { translateSignal, TranslocoModule } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBadgeIndianRupee,
  lucideBookOpen,
  lucideBuilding2,
  lucideLandmark,
  lucideX,
} from '@ng-icons/lucide';
import { DataTable, DataTableStateChangeEvent } from '@shared/datatable/table/data-table';
import { DataTableFeatures } from '@shared/datatable/table/table-features';
import {
  LedgerEntryType,
  PlatformLedgerAccountType,
  PlatformLedgerEntry,
  PlatformLedgerEventType,
  PlatformLedgerFilterParams,
  PlatformLedgerSummary,
} from '@shared/models/wallet';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { CellContext, ColumnDef, PaginationState, SortingState } from '@tanstack/angular-table';
import { EMPTY } from 'rxjs';
import { OverviewMetricCard } from '../dashboards/dashboard-1/overview/components/metric-card';

interface LedgerFilterForm {
  accountType: '' | PlatformLedgerAccountType;
  accountId: string;
  eventType: '' | PlatformLedgerEventType;
  entryType: '' | LedgerEntryType;
  tripId: string;
  from: string;
  to: string;
}

const DEFAULT_FILTERS: LedgerFilterForm = {
  accountType: '',
  accountId: '',
  eventType: '',
  entryType: '',
  tripId: '',
  from: '',
  to: '',
};

const LEDGER_ROLES: AuthRole[] = ['ADMIN', 'OPERATOR', 'ORG_OWNER'];
const ACCOUNT_TYPE_OPTIONS: PlatformLedgerAccountType[] = ['PASSENGER', 'OPERATOR', 'PLATFORM'];
const EVENT_TYPE_OPTIONS: PlatformLedgerEventType[] = ['FARE', 'SETTLEMENT', 'REFUND', 'COMMISSION'];
const ENTRY_TYPE_OPTIONS: LedgerEntryType[] = ['DEBIT', 'CREDIT'];

@Component({
  selector: 'yugo-ledger-page',
  imports: [
    DatePipe,
    RouterLink,
    FormsModule,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    OverviewMetricCard,
    DataTable,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideBadgeIndianRupee, lucideBookOpen, lucideBuilding2, lucideLandmark, lucideX })],
  template: `
    <div *transloco="let t; prefix: 'ledger.page'" class="@container/main flex flex-1 flex-col gap-6">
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
            <span hlmBadge variant="outline">{{ t(isAdmin() ? 'scope.platform' : 'scope.operator') }}</span>
            @if (canViewLedger()) {
              <span hlmBadge variant="outline">{{ summaryAccountType() }}</span>
            }
            <a routerLink="/dashboard" hlmBtn variant="outline">{{ t('back') }}</a>
          </div>
        </div>
      </section>

      @if (canViewLedger()) {
        <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @6xl/main:grid-cols-4">
          <adm-metric-card
            [title]="t(isAdmin() ? 'metrics.primary.adminTitle' : 'metrics.primary.operatorTitle')"
            [value]="primaryMetricAmount()"
            [description]="t(isAdmin() ? 'metrics.primary.adminDescription' : 'metrics.primary.operatorDescription')"
            [tooltip]="t(isAdmin() ? 'metrics.primary.adminTooltip' : 'metrics.primary.operatorTooltip')"
            [icon]="isAdmin() ? 'lucideLandmark' : 'lucideBuilding2'"
            trendValue="+0%"
            [trendUp]="true"
            [chartData]="[1, 2, 2, 3, 3, 4]"
            chartColor="hsl(var(--primary))"
          />
          <adm-metric-card
            [title]="t('metrics.entries.title')"
            [value]="totalEntries().toString()"
            [description]="t('metrics.entries.description')"
            [tooltip]="t('metrics.entries.tooltip')"
            icon="lucideBookOpen"
            trendValue="+0%"
            [trendUp]="true"
            [chartData]="[1, 1, 2, 2, 3, 3]"
            chartColor="hsl(var(--primary))"
          />
          <adm-metric-card
            [title]="t('metrics.accountType.title')"
            [value]="summaryAccountType()"
            [description]="t('metrics.accountType.description')"
            [tooltip]="t('metrics.accountType.tooltip')"
            icon="lucideBuilding2"
            trendValue="+0%"
            [trendUp]="true"
            [chartData]="[1, 2, 2, 2, 3, 3]"
            chartColor="hsl(var(--primary))"
          />
          <adm-metric-card
            [title]="t('metrics.currency.title')"
            [value]="summaryCurrency()"
            [description]="t('metrics.currency.description')"
            [tooltip]="t('metrics.currency.tooltip')"
            icon="lucideBadgeIndianRupee"
            trendValue="+0%"
            [trendUp]="true"
            [chartData]="[1, 1, 1, 1, 1, 1]"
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
                <button type="button" hlmBtn size="sm" variant="ghost" (click)="clearFilters()">
                  {{ t('filters.clear') }}
                </button>
              }
            </div>
          </div>
          <div hlmCardContent class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            @if (isAdmin()) {
              <select
                class="border-input bg-background h-10 rounded-md border px-3 text-sm"
                [ngModel]="filters().accountType"
                (ngModelChange)="updateFilter('accountType', $event)"
              >
                <option value="">{{ t('filters.accountType') }}</option>
                @for (option of accountTypeOptions; track option) {
                  <option [value]="option">{{ option }}</option>
                }
              </select>

              <input
                hlmInput
                class="h-10 text-sm"
                [placeholder]="t('filters.accountId')"
                [ngModel]="filters().accountId"
                (ngModelChange)="updateFilter('accountId', $event)"
              />
            }

            <select
              class="border-input bg-background h-10 rounded-md border px-3 text-sm"
              [ngModel]="filters().eventType"
              (ngModelChange)="updateFilter('eventType', $event)"
            >
              <option value="">{{ t('filters.eventType') }}</option>
              @for (option of eventTypeOptions; track option) {
                <option [value]="option">{{ option }}</option>
              }
            </select>

            <select
              class="border-input bg-background h-10 rounded-md border px-3 text-sm"
              [ngModel]="filters().entryType"
              (ngModelChange)="updateFilter('entryType', $event)"
            >
              <option value="">{{ t('filters.entryType') }}</option>
              @for (option of entryTypeOptions; track option) {
                <option [value]="option">{{ option }}</option>
              }
            </select>

            <input
              hlmInput
              class="h-10 text-sm"
              [placeholder]="t('filters.tripId')"
              [ngModel]="filters().tripId"
              (ngModelChange)="updateFilter('tripId', $event)"
            />

            <input
              hlmInput
              type="datetime-local"
              class="h-10 text-sm"
              [ngModel]="filters().from"
              (ngModelChange)="updateFilter('from', $event)"
            />

            <input
              hlmInput
              type="datetime-local"
              class="h-10 text-sm"
              [ngModel]="filters().to"
              (ngModelChange)="updateFilter('to', $event)"
            />
          </div>
        </section>

        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <div class="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('table.title') }}</h2>
                <p hlmCardDescription>{{ t('table.description') }}</p>
              </div>
              <span hlmBadge variant="outline">{{ totalEntries() }} {{ t('table.countLabel') }}</span>
            </div>
          </div>
          <div hlmCardContent>
            <adm-data-table
              mode="server"
              [columns]="ledgerColumns"
              [data]="entries()"
              [isLoading]="entriesResource.isLoading()"
              [totalElements]="totalEntries()"
              [paginationState]="pagination()"
              [sortingState]="sorting()"
              [pageSizeOptions]="pageSizeOptions"
              [enableColumnResizing]="true"
              (stateChange)="handleTableStateChange($event)"
            >
              <ng-template #amountCell let-context>
                <span class="font-medium">{{ formatCurrency(context.getValue()) }}</span>
              </ng-template>

              <ng-template #entryTypeCell let-context>
                <span hlmBadge variant="outline">{{ context.getValue() }}</span>
              </ng-template>

              <ng-template #eventTypeCell let-context>
                <span hlmBadge variant="outline">{{ context.getValue() }}</span>
              </ng-template>

              <ng-template #accountTypeCell let-context>
                <span hlmBadge variant="outline">{{ context.getValue() }}</span>
              </ng-template>

              <ng-template #tripIdCell let-context>
                <span class="text-sm">{{ context.getValue() || t('table.emptyTripId') }}</span>
              </ng-template>

              <ng-template #createdAtCell let-context>
                {{ context.getValue() | date: 'medium' }}
              </ng-template>
            </adm-data-table>
          </div>
        </section>
      } @else {
        <section hlmCard>
          <div hlmCardContent class="py-10 text-center text-muted-foreground">
            {{ t('unauthorized') }}
          </div>
        </section>
      }
    </div>
  `,
})
export default class LedgerPage {
  private readonly _authService = inject(AuthService);
  private readonly _walletsService = inject(WalletsService);

  protected readonly isAdmin = this._authService.isAdmin;
  protected readonly currentUser = this._authService.currentUser;
  protected readonly accountTypeOptions = ACCOUNT_TYPE_OPTIONS;
  protected readonly eventTypeOptions = EVENT_TYPE_OPTIONS;
  protected readonly entryTypeOptions = ENTRY_TYPE_OPTIONS;
  protected readonly pageSizeOptions = [10, 20, 50];

  protected readonly filters = signal<LedgerFilterForm>({ ...DEFAULT_FILTERS });
  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 20 });
  protected readonly sorting = signal<SortingState>([{ id: 'createdAt', desc: true }]);

  protected readonly canViewLedger = computed(() => {
    const role = this.currentUser()?.role;
    return role ? LEDGER_ROLES.includes(role) : false;
  });

  protected readonly summaryResource = rxResource({
    params: () => {
      if (!this.canViewLedger()) {
        return null;
      }

      const { from, to } = this.filters();
      return this.isAdmin() ? { from: this.toIsoDateTime(from), to: this.toIsoDateTime(to) } : {};
    },
    stream: ({ params }) => (params ? this._walletsService.getPlatformLedgerSummary(params) : EMPTY),
  });

  protected readonly entriesResource = rxResource({
    params: () => {
      if (!this.canViewLedger()) {
        return null;
      }

      const filters = this.filters();
      const params: PlatformLedgerFilterParams = {
        eventType: filters.eventType || undefined,
        entryType: filters.entryType || undefined,
        tripId: filters.tripId.trim() || undefined,
        from: this.toIsoDateTime(filters.from),
        to: this.toIsoDateTime(filters.to),
        page: this.pagination().pageIndex,
        size: this.pagination().pageSize,
        sort: this.serializeSort(this.sorting()),
      };

      if (this.isAdmin()) {
        params.accountType = filters.accountType || undefined;
        params.accountId = filters.accountId.trim() || undefined;
      }

      return params;
    },
    stream: ({ params }) => (params ? this._walletsService.getPlatformLedgerEntries(params) : EMPTY),
  });

  protected readonly amountCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, number>>>('amountCell');
  protected readonly entryTypeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, LedgerEntryType>>>('entryTypeCell');
  protected readonly eventTypeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, PlatformLedgerEventType>>>('eventTypeCell');
  protected readonly accountTypeCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, PlatformLedgerAccountType>>>('accountTypeCell');
  protected readonly tripIdCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, string | null | undefined>>>('tripIdCell');
  protected readonly createdAtCell =
    viewChild.required<TemplateRef<CellContext<DataTableFeatures, PlatformLedgerEntry, string>>>('createdAtCell');

  protected readonly entries = computed(() => this.entriesResource.value()?.content ?? []);
  protected readonly totalEntries = computed(() => this.entriesResource.value()?.totalElements ?? 0);
  protected readonly filtersActive = computed(() => Object.values(this.filters()).some((value) => value !== ''));
  protected readonly summary = computed(() => (this.summaryResource.value() as PlatformLedgerSummary | undefined) ?? undefined);

  protected readonly ledgerColumns: ColumnDef<DataTableFeatures, PlatformLedgerEntry>[] = [
    { id: 'txRef', accessorKey: 'txRef', header: translateSignal('page.table.columns.txRef') },
    { id: 'eventType', accessorKey: 'eventType', header: translateSignal('page.table.columns.eventType'), cell: () => this.eventTypeCell() },
    { id: 'entryType', accessorKey: 'entryType', header: translateSignal('page.table.columns.entryType'), cell: () => this.entryTypeCell() },
    { id: 'accountType', accessorKey: 'accountType', header: translateSignal('page.table.columns.accountType'), cell: () => this.accountTypeCell() },
    { id: 'accountId', accessorKey: 'accountId', header: translateSignal('page.table.columns.accountId') },
    { id: 'tripId', accessorKey: 'tripId', header: translateSignal('page.table.columns.tripId'), cell: () => this.tripIdCell() },
    { id: 'amount', accessorKey: 'amount', header: translateSignal('page.table.columns.amount'), cell: () => this.amountCell() },
    { id: 'createdAt', accessorKey: 'createdAt', header: translateSignal('page.table.columns.createdAt'), cell: () => this.createdAtCell() },
  ];

  protected handleTableStateChange(state: DataTableStateChangeEvent): void {
    this.pagination.set(state.pagination);
    this.sorting.set(state.sorting.length ? state.sorting : [{ id: 'createdAt', desc: true }]);
  }

  protected clearFilters(): void {
    this.filters.set({ ...DEFAULT_FILTERS });
    this.pagination.update((state) => ({ ...state, pageIndex: 0 }));
  }

  protected updateFilter<K extends keyof LedgerFilterForm>(key: K, value: LedgerFilterForm[K]): void {
    this.filters.update((current) => ({ ...current, [key]: value }));
    this.pagination.update((state) => ({ ...state, pageIndex: 0 }));
  }

  protected primaryMetricAmount(): string {
    const summary = this.summary();
    const key = this.isAdmin() ? 'totalRevenue' : 'balance';
    const amount = Number(summary?.[key] ?? 0);
    return this.formatCurrency(Number.isFinite(amount) ? amount : 0, this.summaryCurrency());
  }

  protected summaryAccountType(): string {
    return String(this.summary()?.accountType ?? (this.isAdmin() ? 'PLATFORM' : 'OPERATOR'));
  }

  protected summaryCurrency(): string {
    return String(this.summary()?.currency ?? 'NPR');
  }

  protected formatCurrency(amount: number, currency = 'NPR'): string {
    return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }

  private serializeSort(sorting: SortingState): string {
    const sort = sorting[0];
    return sort ? `${sort.id},${sort.desc ? 'desc' : 'asc'}` : 'createdAt,desc';
  }

  private toIsoDateTime(value: string): string | undefined {
    if (!value) {
      return undefined;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  }
}
