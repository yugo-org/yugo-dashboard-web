import { Component, input } from '@angular/core';
import { CompactPagination } from '@shared/components/compact-pagination/compact-pagination';

import { RowData, Table } from '@tanstack/angular-table';
import { DataTableFeatures } from '../table/table-features';

/**
 * Pagination controls for the DataTable component.
 * Provides navigation buttons and page size selection.
 *
 * @example
 * ```html
 * <adm-pagination
 *   [table]="table"
 *   [pageSizeOptions]="[5, 10, 25, 50]"
 * />
 * ```
 *
 * @template T - The type of data rows in the table
 */
@Component({
  selector: 'adm-pagination',
  imports: [CompactPagination],
  template: `
    <adm-compact-pagination
      [currentPage]="table().atoms.pagination.get().pageIndex + 1"
      [totalPages]="table().getPageCount()"
      [canGoPrevious]="table().getCanPreviousPage()"
      [canGoNext]="table().getCanNextPage()"
      (first)="table().firstPage()"
      (previous)="table().previousPage()"
      (next)="table().nextPage()"
      (last)="table().lastPage()"
    />
  `,
})
export class DataTablePagination<T extends RowData> {
  // ==========================================
  // Inputs
  // ==========================================

  /**
   * Available options for the page size dropdown.
   */
  public readonly pageSizeOptions = input([10, 25, 50, 100]);

  /**
   * The TanStack Table instance to control.
   * Required for accessing pagination state and methods.
   */
  public readonly table = input.required<Table<DataTableFeatures, T>>();
}
