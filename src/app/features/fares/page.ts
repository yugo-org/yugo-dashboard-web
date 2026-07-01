import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronFirst, lucideChevronLast, lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { CompactPagination } from '@shared/components/compact-pagination/compact-pagination';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { RoutesService } from '../routes-stops/service/routes.service';

@Component({
  selector: 'yugo-fares-page',
  imports: [RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports, CompactPagination],
  providers: [
    provideIcons({
      lucideChevronFirst,
      lucideChevronLast,
      lucideChevronLeft,
      lucideChevronRight,
    }),
  ],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
        <div class="space-y-2">
          <div>
            <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">Route fare table</h1>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span hlmBadge variant="outline">{{ totalRoutes() }} routes</span>
          <span hlmBadge variant="outline">{{ totalPages() }} pages</span>
        </div>
      </div>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">Routes</h2>
              <p hlmCardDescription>Select a route to view its stops and calculate fares.</p>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-muted-foreground text-sm"
                >{{ routeRangeStart() }}-{{ routeRangeEnd() }} of {{ totalRoutes() }} routes</span
              >
              @if (routesResource.isLoading()) {
                <hlm-spinner />
              }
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
          </div>
        </div>

        <div hlmCardContent class="overflow-x-auto p-0">
          <table class="min-w-full border-separate border-spacing-0">
            <thead>
              <tr class="bg-muted/30 text-left text-sm">
                <th class="border-b px-4 py-3 font-medium">Code</th>
                <th class="border-b px-4 py-3 font-medium">Name</th>
                <th class="border-b px-4 py-3 font-medium">Stops</th>
                <th class="border-b px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (route of routes(); track route.routeId) {
                <tr
                  class="hover:bg-muted/50 cursor-pointer border-b transition-colors last:border-b-0"
                  [routerLink]="['/fares', route.routeId]"
                >
                  <td class="px-4 py-3 align-top font-medium">{{ route.code }}</td>
                  <td class="px-4 py-3 align-top">
                    <div class="flex flex-col gap-1">
                      <span class="font-medium">{{ route.name }}</span>
                      <span class="text-muted-foreground text-xs"
                        >{{ route.stopCount }} stop{{ route.stopCount === 1 ? '' : 's' }}</span
                      >
                    </div>
                  </td>
                  <td class="px-4 py-3 align-top">{{ route.stopCount }}</td>
                  <td class="px-4 py-3 align-top">
                    <span
                      hlmBadge
                      variant="outline"
                      [class.text-emerald-700]="route.active"
                      [class.text-amber-700]="!route.active"
                    >
                      {{ route.active ? 'ACTIVE' : 'INACTIVE' }}
                    </span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td class="text-muted-foreground px-4 py-8 text-center text-sm" colspan="4">
                    No routes returned by the API.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div hlmCardContent class="flex items-center justify-between border-t px-6 py-4">
          <p class="text-muted-foreground text-sm">
            {{ routeRangeStart() }}-{{ routeRangeEnd() }} of {{ totalRoutes() }} routes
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
      </section>
    </div>
  `,
})
export default class FaresPage {
  private readonly _routesService = inject(RoutesService);
  private readonly _pageSize = 10;

  protected readonly routePageIndex = signal(0);

  protected readonly routesResource = rxResource({
    params: () => ({
      page: this.routePageIndex(),
      size: this._pageSize,
    }),
    stream: ({ params }) => this._routesService.getRoutes(params),
  });

  protected readonly routes = computed(() => this.routesResource.value()?.content ?? []);
  protected readonly totalRoutes = computed(() => this.routesResource.value()?.totalElements ?? 0);
  protected readonly currentPage = computed(() => this.routePageIndex() + 1);
  protected readonly totalPages = computed(() => this.routesResource.value()?.totalPages ?? 1);
  protected readonly routeRangeStart = computed(() => {
    if (!this.totalRoutes() || !this.routes().length) return 0;
    const pageNumber = this.routesResource.value()?.number ?? this.routePageIndex();
    const pageSize = this.routesResource.value()?.size ?? this._pageSize;
    return pageNumber * pageSize + 1;
  });
  protected readonly routeRangeEnd = computed(() => {
    if (!this.totalRoutes() || !this.routes().length) return 0;
    return Math.min(this.routeRangeStart() + this.routes().length - 1, this.totalRoutes());
  });
  protected readonly canGoToPreviousPage = computed(() => this.routePageIndex() > 0);
  protected readonly canGoToNextPage = computed(() => this.routePageIndex() + 1 < this.totalPages());

  protected goToFirstPage(): void {
    this.routePageIndex.set(0);
  }

  protected goToPreviousPage(): void {
    if (!this.canGoToPreviousPage()) return;
    this.routePageIndex.update((page) => page - 1);
  }

  protected goToNextPage(): void {
    if (!this.canGoToNextPage()) return;
    this.routePageIndex.update((page) => page + 1);
  }

  protected goToLastPage(): void {
    this.routePageIndex.set(this.totalPages() - 1);
  }
}
