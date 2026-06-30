import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronFirst,
  lucideChevronLast,
  lucideChevronLeft,
  lucideChevronRight,
  lucideEllipsisVertical,
  lucideEye,
  lucideMapPinned,
  lucidePencil,
  lucidePlus,
  lucidePower,
  lucidePowerOff,
  lucideSearch,
  lucideX,
} from '@ng-icons/lucide';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth-service';
import { Route, RouteFilterParams } from '@shared/models/route-stop';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { PaginationState } from '@tanstack/angular-table';
import { FormsModule } from '@angular/forms';
import { RouteForm } from './components/form/route-form';
import { RoutesService } from './service/routes.service';

@Component({
  selector: 'yugo-routes-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTableImports,
    HlmDropdownMenuImports,
    FormsModule,
    HlmInput,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideChevronFirst,
      lucideChevronLast,
      lucideChevronLeft,
      lucideChevronRight,
      lucideEllipsisVertical,
      lucideEye,
      lucideMapPinned,
      lucidePencil,
      lucidePlus,
      lucidePower,
      lucidePowerOff,
      lucideSearch,
      lucideX,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'routes.page'" class="@container/main flex flex-1 flex-col gap-6">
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
            <span hlmBadge variant="outline">{{ totalRoutes() }} {{ t('badgeRoutes') }}</span>
            <a routerLink="/routes/stops" hlmBtn variant="outline">
              <ng-icon name="lucideMapPinned" />
              {{ t('stopsLink') }}
            </a>

            <a routerLink="/journey-planner" hlmBtn variant="default">
              <ng-icon name="lucideRoute" />
              {{ t('plannerLink') }}
            </a>
            @if (canManageRoutes()) {
              <button type="button" hlmBtn (click)="createRoute()">
                <ng-icon name="lucidePlus" />
                {{ t('newRoute') }}
              </button>
            }
          </div>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('routesPanel.title') }}</h2>
              <p hlmCardDescription>{{ t('routesPanel.description') }}</p>
            </div>
            <div class="flex items-center gap-3">
              @if (routesResource.isLoading()) {
                <hlm-spinner />
              }
              <span class="text-muted-foreground text-sm">{{ totalRoutes() }} {{ t('badgeRoutes') }}</span>
            </div>
          </div>
        </div>

        <div hlmCardContent class="p-0">
          <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
            <ng-icon name="lucideSearch" class="text-muted-foreground size-4 shrink-0" />
            <input
              hlmInput
              class="h-9 max-w-56 text-sm"
              [placeholder]="t('routesPanel.filterRouteId')"
              [ngModel]="routeFilterRouteId()"
              (ngModelChange)="onRouteFilterChange('routeId', $event)"
            />
            <input
              hlmInput
              class="h-9 max-w-48 text-sm"
              [placeholder]="t('routesPanel.filterName')"
              [ngModel]="routeFilterName()"
              (ngModelChange)="onRouteFilterChange('name', $event)"
            />
            <input
              hlmInput
              class="h-9 max-w-32 text-sm"
              [placeholder]="t('routesPanel.filterCode')"
              [ngModel]="routeFilterCode()"
              (ngModelChange)="onRouteFilterChange('code', $event)"
            />
            @if (routeFilterName() || routeFilterCode() || routeFilterRouteId()) {
              <button type="button" hlmBtn size="sm" variant="ghost" (click)="clearRouteFilters()">
                <ng-icon name="lucideX" />
                {{ t('routesPanel.filterClear') }}
              </button>
            }
          </div>

          @if (routesResource.isLoading() && !routes().length) {
            <div class="flex items-center gap-3 px-6 py-8 text-sm text-muted-foreground">
              <hlm-spinner />
              {{ t('routesPanel.loading') }}
            </div>
          } @else {
            <div hlmTableContainer>
              <table hlmTable>
                <thead hlmTHead>
                  <tr hlmTr>
                    <th hlmTh>{{ t('routesPanel.columns.code') }}</th>
                    <th hlmTh>{{ t('routesPanel.columns.name') }}</th>
                    <th hlmTh>Stops</th>
                    <th hlmTh>{{ t('routesPanel.columns.status') }}</th>
                    <th hlmTh class="text-right">{{ t('routesPanel.columns.actions') }}</th>
                  </tr>
                </thead>
                <tbody hlmTBody>
                  @for (route of routes(); track routeIdFor(route)) {
                    <tr hlmTr class="cursor-pointer" [routerLink]="['/routes', routeIdFor(route)]">
                      <td hlmTd class="font-medium">{{ route.code }}</td>
                      <td hlmTd>
                        <div class="flex flex-col gap-1">
                          <span class="font-medium">{{ route.name }}</span>
                          <span class="text-muted-foreground text-xs">{{ route.stopCount }} stop{{ route.stopCount === 1 ? '' : 's' }}</span>
                        </div>
                      </td>
                      <td hlmTd>{{ route.stopCount }}</td>
                      <td hlmTd>
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-emerald-700]="route.active"
                          [class.text-amber-700]="!route.active"
                        >
                          {{ route.active ? 'ACTIVE' : 'INACTIVE' }}
                        </span>
                      </td>
                      <td hlmTd (click)="$event.stopPropagation()">
                        <button type="button" hlmBtn variant="ghost" size="icon" align="end" [hlmDropdownMenuTrigger]="routeMenu">
                          <ng-icon name="lucideEllipsisVertical" class="size-4" />
                        </button>
                        <ng-template #routeMenu>
                          <hlm-dropdown-menu>
                            <hlm-dropdown-menu-group>
                              <a hlmDropdownMenuItem [routerLink]="['/routes', routeIdFor(route)]">
                                <ng-icon name="lucideEye" class="size-3.5" />
                                {{ t('routesPanel.view') }}
                              </a>
                              @if (canManageRoutes()) {
                                <button type="button" hlmDropdownMenuItem (click)="editRoute(route)">
                                  <ng-icon name="lucidePencil" class="size-3.5" />
                                  {{ t('routesPanel.edit') }}
                                </button>
                                <hlm-dropdown-menu-separator />
                                <button type="button" hlmDropdownMenuItem (click)="toggleRouteState(route)">
                                  <ng-icon [name]="route.isActive ? 'lucidePowerOff' : 'lucidePower'" class="size-3.5" />
                                  {{ route.isActive ? t('routesPanel.deactivate') : t('routesPanel.activate') }}
                                </button>
                              }
                            </hlm-dropdown-menu-group>
                          </hlm-dropdown-menu>
                        </ng-template>
                      </td>
                    </tr>
                  } @empty {
                    <tr hlmTr>
                      <td hlmTd class="py-8 text-center text-muted-foreground" colspan="5">
                        {{ t('routesPanel.noData') }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="flex items-center justify-between border-t px-6 py-4">
              <p class="text-muted-foreground text-sm">{{ routes().length }} of {{ totalRoutes() }} {{ t('badgeRoutes') }}</p>
              <div class="flex items-center gap-1">
                <button type="button" size="icon-sm" variant="outline" hlmBtn [disabled]="!canGoToPreviousRoutePage()" (click)="goToFirstRoutePage()">
                  <ng-icon name="lucideChevronFirst" />
                </button>
                <button type="button" size="icon-sm" variant="outline" hlmBtn [disabled]="!canGoToPreviousRoutePage()" (click)="goToPreviousRoutePage()">
                  <ng-icon name="lucideChevronLeft" />
                </button>
                <span class="text-muted-foreground mx-1 min-w-20 text-center text-sm">
                  {{ t('routesPanel.page', { page: currentRoutePage(), total: routeTotalPages() }) }}
                </span>
                <button type="button" size="icon-sm" variant="outline" hlmBtn [disabled]="!canGoToNextRoutePage()" (click)="goToNextRoutePage()">
                  <ng-icon name="lucideChevronRight" />
                </button>
                <button type="button" size="icon-sm" variant="outline" hlmBtn [disabled]="!canGoToNextRoutePage()" (click)="goToLastRoutePage()">
                  <ng-icon name="lucideChevronLast" />
                </button>
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class RoutesPage {
  private readonly _routesService = inject(RoutesService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _authService = inject(AuthService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _router = inject(Router);

  protected readonly canManageRoutes = this._authService.isSuperAdmin;

  protected readonly routeFilterName = signal('');
  protected readonly routeFilterCode = signal('');
  protected readonly routeFilterRouteId = signal('');
  protected readonly routePagination = signal<PaginationState>({ pageIndex: 0, pageSize: 20 });

  private readonly _filterDelay = signal<boolean>(false);

  constructor() {
    effect(() => {
      if (this._filterDelay()) {
        const timer = setTimeout(() => {
          this._filterDelay.set(false);
          this.routesResource.reload();
        }, 350);
        return () => clearTimeout(timer);
      }
      return;
    });
  }

  protected readonly routesResource = rxResource({
    params: () => {
      const filters: RouteFilterParams = {
        page: this.routePagination().pageIndex,
        size: this.routePagination().pageSize,
      };
      if (this.routeFilterName()) filters.name = this.routeFilterName();
      if (this.routeFilterCode()) filters.code = this.routeFilterCode();
      if (this.routeFilterRouteId()) filters.routeId = this.routeFilterRouteId();
      return filters;
    },
    stream: ({ params }) => this._routesService.getRoutes(params as RouteFilterParams),
  });

  protected readonly routes = computed(() => this.routesResource.value()?.content ?? []);
  protected readonly routeTotalElements = computed(() => this.routesResource.value()?.totalElements ?? 0);
  protected readonly totalRoutes = computed(() => this.routesResource.value()?.totalElements ?? 0);
  protected readonly currentRoutePage = computed(() => this.routePagination().pageIndex + 1);
  protected readonly routeTotalPages = computed(() => this.routesResource.value()?.totalPages ?? 1);
  protected readonly canGoToPreviousRoutePage = computed(() => this.routePagination().pageIndex > 0);
  protected readonly canGoToNextRoutePage = computed(() => this.routePagination().pageIndex + 1 < this.routeTotalPages());
  protected readonly activeRoutes = computed(() => this.routes().filter((route) => route.active));

  protected onRouteFilterChange(field: string, value: string): void {
    if (field === 'name') this.routeFilterName.set(value);
    if (field === 'code') this.routeFilterCode.set(value);
    if (field === 'routeId') this.routeFilterRouteId.set(value);
    this.routePagination.update((state) => ({ ...state, pageIndex: 0 }));
    this._filterDelay.set(true);
  }

  protected clearRouteFilters(): void {
    this.routeFilterName.set('');
    this.routeFilterCode.set('');
    this.routeFilterRouteId.set('');
    this.routePagination.update((state) => ({ ...state, pageIndex: 0 }));
    this.routesResource.reload();
  }

  protected goToFirstRoutePage(): void {
    this.routePagination.update((state) => ({ ...state, pageIndex: 0 }));
    this.routesResource.reload();
  }

  protected goToPreviousRoutePage(): void {
    this.routePagination.update((state) => ({ ...state, pageIndex: Math.max(state.pageIndex - 1, 0) }));
    this.routesResource.reload();
  }

  protected goToNextRoutePage(): void {
    if (!this.canGoToNextRoutePage()) return;
    this.routePagination.update((state) => ({ ...state, pageIndex: state.pageIndex + 1 }));
    this.routesResource.reload();
  }

  protected goToLastRoutePage(): void {
    this.routePagination.update((state) => ({ ...state, pageIndex: this.routeTotalPages() - 1 }));
    this.routesResource.reload();
  }

  protected createRoute(): void {
    this._router.navigate(['/routes', 'new']);
  }

  protected editRoute(route: Route): void {
    const dialogRef = this._dialogService.open(RouteForm, {
      context: { route },
      autoFocus: false,
      contentClass: 'sm:min-w-xl',
    });

    dialogRef.closed$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((result) => {
      if (result) {
        this.routesResource.reload();
      }
    });
  }

  protected toggleRouteState(route: Route): void {
    const isCurrentlyActive = route.active;
    const request$ = isCurrentlyActive
      ? this._routesService.deactivateRoute(this.routeIdFor(route))
      : this._routesService.activateRoute(this.routeIdFor(route));

    request$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe({
      next: () => {
        toast.success(this._transloco.translate(isCurrentlyActive ? 'routes.toast.routeDeactivated' : 'routes.toast.routeActivated'));
        this.routesResource.reload();
      },
      error: () => {
        toast.error(this._transloco.translate(isCurrentlyActive ? 'routes.toast.routeDeactivateFailed' : 'routes.toast.routeActivateFailed'));
      },
    });
  }

  protected routeIdFor(route: Route): string {
    return route.routeId;
  }
}
