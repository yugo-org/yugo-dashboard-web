import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronFirst, lucideChevronLast, lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'adm-compact-pagination',
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideChevronFirst, lucideChevronLast, lucideChevronLeft, lucideChevronRight })],
  template: `
    <div class="flex items-center justify-center gap-2 sm:gap-3">
      <button
        type="button"
        size="icon-sm"
        variant="outline"
        hlmBtn
        [disabled]="!canGoPrevious()"
        aria-label="First page"
        (click)="first.emit()"
      >
        <ng-icon name="lucideChevronFirst" class="rtl:rotate-180" />
      </button>
      <button
        type="button"
        size="icon-sm"
        variant="outline"
        hlmBtn
        [disabled]="!canGoPrevious()"
        aria-label="Previous page"
        (click)="previous.emit()"
      >
        <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" />
      </button>

      <span class="text-muted-foreground mx-4 min-w-16 text-center text-lg font-medium tabular-nums sm:mx-8">
        {{ currentPage() }} / {{ totalPages() }}
      </span>

      <button
        type="button"
        size="icon-sm"
        variant="outline"
        hlmBtn
        [disabled]="!canGoNext()"
        aria-label="Next page"
        (click)="next.emit()"
      >
        <ng-icon name="lucideChevronRight" class="rtl:rotate-180" />
      </button>
      <button
        type="button"
        size="icon-sm"
        variant="outline"
        hlmBtn
        [disabled]="!canGoNext()"
        aria-label="Last page"
        (click)="last.emit()"
      >
        <ng-icon name="lucideChevronLast" class="rtl:rotate-180" />
      </button>
    </div>
  `,
})
export class CompactPagination {
  public readonly currentPage = input(1);
  public readonly totalPages = input(1);
  public readonly canGoPrevious = input(false);
  public readonly canGoNext = input(false);

  public readonly first = output<void>();
  public readonly previous = output<void>();
  public readonly next = output<void>();
  public readonly last = output<void>();
}
