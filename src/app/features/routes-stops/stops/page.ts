import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronLeft,
  lucideMapPinned,
  lucidePencil,
  lucidePlus,
  lucideSearch,
  lucideTrash2,
  lucideX,
} from '@ng-icons/lucide';
import { CompactPagination } from '@shared/components/compact-pagination/compact-pagination';
import { Stop, StopFilterParams } from '@shared/models/route-stop';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { PaginationState } from '@tanstack/angular-table';
import { StopForm } from '../components/form/stop-form';
import { RoutesService } from '../service/routes.service';

@Component({
  selector: 'yugo-stops-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTableImports,
    FormsModule,
    HlmInput,
    TranslocoModule,
    CompactPagination,
  ],
  providers: [
    provideIcons({
      lucideChevronLeft,
      lucideMapPinned,
      lucidePencil,
      lucidePlus,
      lucideSearch,
      lucideTrash2,
      lucideX,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'routes.stopsPage'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <a routerLink="/routes" hlmBtn variant="ghost" size="sm" class="mb-1 -ml-2">
              <ng-icon name="lucideChevronLeft" />
              {{ t('back') }}
            </a>
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span hlmBadge variant="outline">{{ totalStops() }} {{ t('countLabel') }}</span>
            @if (canManageStops()) {
              <button type="button" hlmBtn (click)="createStop()">
                <ng-icon name="lucidePlus" />
                {{ t('newStop') }}
              </button>
            }
          </div>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('panel.title') }}</h2>
              <p hlmCardDescription>{{ t('panel.description') }}</p>
            </div>
            <div class="flex items-center gap-3">
              @if (stopsResource.isLoading()) {
                <hlm-spinner />
              }
              <span class="text-muted-foreground text-sm">{{
                t('panel.page', { page: currentPage(), total: totalPages() })
              }}</span>
            </div>
          </div>
        </div>

        <div hlmCardContent class="p-0">
          <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
            <ng-icon name="lucideSearch" class="text-muted-foreground size-4 shrink-0" />
            <input
              hlmInput
              class="h-9 max-w-48 text-sm"
              [placeholder]="t('panel.filterName')"
              [ngModel]="stopFilterName()"
              (ngModelChange)="onFilterChange('name', $event)"
            />
            <input
              hlmInput
              class="h-9 max-w-32 text-sm"
              [placeholder]="t('panel.filterCode')"
              [ngModel]="stopFilterCode()"
              (ngModelChange)="onFilterChange('code', $event)"
            />
            <select
              class="bg-background h-9 rounded-md border px-3 text-sm"
              [ngModel]="stopFilterClass()"
              (ngModelChange)="onFilterChange('stopClass', $event)"
            >
              <option value="">{{ t('panel.filterClass') }}</option>
              <option value="MAJOR">MAJOR</option>
              <option value="MINOR">MINOR</option>
            </select>
            @if (stopFilterName() || stopFilterCode() || stopFilterClass()) {
              <button type="button" hlmBtn size="sm" variant="ghost" (click)="clearFilters()">
                <ng-icon name="lucideX" />
                {{ t('panel.filterClear') }}
              </button>
            }
          </div>

          @if (stopsResource.isLoading() && !stops().length) {
            <div class="text-muted-foreground flex items-center gap-3 px-6 py-8 text-sm">
              <hlm-spinner />
              {{ t('panel.loading') }}
            </div>
          } @else {
            <div hlmTableContainer>
              <table hlmTable>
                <thead hlmTHead>
                  <tr hlmTr>
                    <th hlmTh>{{ t('panel.columns.code') }}</th>
                    <th hlmTh>{{ t('panel.columns.name') }}</th>
                    <th hlmTh>{{ t('panel.columns.class') }}</th>
                    <th hlmTh>{{ t('panel.columns.radius') }}</th>
                    <th hlmTh>{{ t('panel.columns.coordinates') }}</th>
                    <th hlmTh class="text-right">{{ t('panel.columns.actions') }}</th>
                  </tr>
                </thead>
                <tbody hlmTBody>
                  @for (stop of stops(); track stopIdFor(stop)) {
                    <tr hlmTr>
                      <td hlmTd class="font-medium">{{ stop.code }}</td>
                      <td hlmTd>
                        <div class="flex flex-col gap-1">
                          <span class="font-medium">{{ stop.name }}</span>
                          <span class="text-muted-foreground text-xs">{{ stopIdFor(stop) }}</span>
                        </div>
                      </td>
                      <td hlmTd>
                        <span hlmBadge variant="outline" [class.text-primary]="stop.stopClass === 'MAJOR'">
                          {{ stop.stopClass ?? 'UNSPECIFIED' }}
                        </span>
                      </td>
                      <td hlmTd>{{ stop.detectionRadius ?? 50 }} m</td>
                      <td hlmTd class="text-muted-foreground">
                        {{ stop.latitude.toFixed(4) }}, {{ stop.longitude.toFixed(4) }}
                      </td>
                      <td hlmTd>
                        <div class="flex flex-wrap justify-end gap-1">
                          @if (canManageStops()) {
                            <button type="button" hlmBtn size="sm" variant="outline" (click)="editStop(stop)">
                              <ng-icon name="lucidePencil" class="size-3.5" />
                              <span class="sr-only">{{ t('panel.edit') }}</span>
                            </button>
                            <button type="button" hlmBtn size="sm" variant="destructive" (click)="deleteStop(stop)">
                              <ng-icon name="lucideTrash2" class="size-3.5" />
                              <span class="sr-only">{{ t('panel.delete') }}</span>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr hlmTr>
                      <td hlmTd class="text-muted-foreground py-8 text-center" colspan="6">
                        {{ t('panel.noData') }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="flex items-center justify-between border-t px-6 py-4">
              <p class="text-muted-foreground text-sm">
                {{ stopRangeStart() }}-{{ stopRangeEnd() }} of {{ totalElements() }}
              </p>
              <adm-compact-pagination
                [currentPage]="currentPage()"
                [totalPages]="totalPages()"
                [canGoPrevious]="canGoToPreviousPage()"
                [canGoNext]="canGoToNextPage()"
                (first)="goToFirstPage()"
                (previous)="goToPreviousPage()"
                (next)="goToNextPage()"
                (last)="goToLastPage()"
              />
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class StopsPage {
  private readonly _routesService = inject(RoutesService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _authService = inject(AuthService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly canManageStops = this._authService.isSuperAdmin;

  protected readonly stopFilterName = signal('');
  protected readonly stopFilterCode = signal('');
  protected readonly stopFilterClass = signal('');
  protected readonly stopPagination = signal<PaginationState>({ pageIndex: 0, pageSize: 20 });

  private readonly _filterDelay = signal<boolean>(false);

  constructor() {
    effect(() => {
      if (this._filterDelay()) {
        const timer = setTimeout(() => {
          this._filterDelay.set(false);
          this.stopsResource.reload();
        }, 350);
        return () => clearTimeout(timer);
      }
      return;
    });
  }

  protected readonly stopsResource = rxResource({
    params: () => {
      const filters: StopFilterParams = {
        page: this.stopPagination().pageIndex,
        size: this.stopPagination().pageSize,
      };
      if (this.stopFilterName()) filters.name = this.stopFilterName();
      if (this.stopFilterCode()) filters.code = this.stopFilterCode();
      if (this.stopFilterClass()) filters.stopClass = this.stopFilterClass();
      return filters;
    },
    stream: ({ params }) => this._routesService.getStops(params as StopFilterParams),
  });

  protected readonly stops = computed(() => this.stopsResource.value()?.content ?? []);
  protected readonly totalElements = computed(() => this.stopsResource.value()?.totalElements ?? 0);
  protected readonly totalStops = computed(() => this.stopsResource.value()?.totalElements ?? 0);
  protected readonly currentPage = computed(
    () => (this.stopsResource.value()?.number ?? this.stopPagination().pageIndex) + 1
  );
  protected readonly totalPages = computed(() => Math.max(this.stopsResource.value()?.totalPages ?? 0, 1));
  protected readonly stopRangeStart = computed(() => {
    if (!this.totalElements() || !this.stops().length) return 0;
    const pageNumber = this.stopsResource.value()?.number ?? this.stopPagination().pageIndex;
    const pageSize = this.stopsResource.value()?.size ?? this.stopPagination().pageSize;
    return pageNumber * pageSize + 1;
  });
  protected readonly stopRangeEnd = computed(() => {
    if (!this.totalElements() || !this.stops().length) return 0;
    return Math.min(this.stopRangeStart() + this.stops().length - 1, this.totalElements());
  });
  protected readonly canGoToPreviousPage = computed(() => this.stopPagination().pageIndex > 0);
  protected readonly canGoToNextPage = computed(() => this.stopPagination().pageIndex + 1 < this.totalPages());

  protected onFilterChange(field: string, value: string): void {
    if (field === 'name') this.stopFilterName.set(value);
    if (field === 'code') this.stopFilterCode.set(value);
    if (field === 'stopClass') this.stopFilterClass.set(value);
    this.stopPagination.update((state) => ({ ...state, pageIndex: 0 }));
    this._filterDelay.set(true);
  }

  protected clearFilters(): void {
    this.stopFilterName.set('');
    this.stopFilterCode.set('');
    this.stopFilterClass.set('');
    this.stopPagination.update((state) => ({ ...state, pageIndex: 0 }));
    this.stopsResource.reload();
  }

  protected goToFirstPage(): void {
    this.stopPagination.update((state) => ({ ...state, pageIndex: 0 }));
    this.stopsResource.reload();
  }

  protected goToPreviousPage(): void {
    this.stopPagination.update((state) => ({ ...state, pageIndex: Math.max(state.pageIndex - 1, 0) }));
    this.stopsResource.reload();
  }

  protected goToNextPage(): void {
    if (!this.canGoToNextPage()) return;
    this.stopPagination.update((state) => ({ ...state, pageIndex: state.pageIndex + 1 }));
    this.stopsResource.reload();
  }

  protected goToLastPage(): void {
    this.stopPagination.update((state) => ({ ...state, pageIndex: this.totalPages() - 1 }));
    this.stopsResource.reload();
  }

  protected createStop(): void {
    if (!this.canManageStops()) return;

    const dialogRef = this._dialogService.open(StopForm, {
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.stopsResource.reload();
      }
    });
  }

  protected editStop(stop: Stop): void {
    if (!this.canManageStops()) return;

    const dialogRef = this._dialogService.open(StopForm, {
      context: { stop },
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.stopsResource.reload();
      }
    });
  }

  protected deleteStop(stop: Stop): void {
    if (!this.canManageStops()) return;

    if (!window.confirm(`Delete stop ${stop.name}?`)) {
      return;
    }

    this._routesService
      .deleteStop(this.stopIdFor(stop))
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success(this._transloco.translate('routes.toast.stopDeleted'));
          this.stopsResource.reload();
        },
        error: () => {
          toast.error(this._transloco.translate('routes.toast.stopDeleteFailed'));
        },
      });
  }

  protected stopIdFor(stop: Stop): string {
    return stop.stopId;
  }
}
