import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ErrorState } from '@shared/components/error-state/error-state';
import { TicketsService, type Ticket } from './service/tickets.service';

const STATUSES = ['ALL', 'ACTIVE', 'SETTLED', 'CANCELLED', 'EXPIRED', 'OWED'] as const;

@Component({
  selector: 'adm-tickets-page',
  imports: [
    DatePipe,
    DecimalPipe,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    ErrorState,
  ],
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-primary text-[11px] font-bold tracking-[0.14em] uppercase">Payments</p>
          <h1 class="text-xl font-bold">Travel tickets</h1>
          <p class="text-muted-foreground text-sm">Value passengers locked up front to ride offline.</p>
        </div>
        <span hlmBadge variant="outline">{{ total() }} tickets</span>
      </div>

      <div class="grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ activeCount() }}</p>
          <p class="text-muted-foreground text-sm">Active on this page</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight">NPR {{ lockedTotal() | number: '1.0-0' }}</p>
          <p class="text-muted-foreground text-sm">Locked now</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight">NPR {{ spentTotal() | number: '1.0-0' }}</p>
          <p class="text-muted-foreground text-sm">Spent on fares</p>
        </div>
        <div>
          <p class="text-2xl font-semibold tracking-tight text-amber-600">{{ owedCount() }}</p>
          <p class="text-muted-foreground text-sm">Owed</p>
        </div>
      </div>

      <!-- Status filter -->
      <div class="flex flex-wrap gap-2">
        @for (s of statuses; track s) {
          <button
            hlmBtn
            size="sm"
            [variant]="status() === s ? 'default' : 'outline'"
            (click)="setStatus(s)"
          >
            {{ label(s) }}
          </button>
        }
      </div>

      @if (ticketsResource.error()) {
        <adm-error-state (retry)="ticketsResource.reload()" />
      } @else {
        <section hlmCard>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
                <tr>
                  <th class="px-4 py-2">Ticket</th>
                  <th class="px-4 py-2">Value</th>
                  <th class="px-4 py-2">Left</th>
                  <th class="px-4 py-2">Spent</th>
                  <th class="px-4 py-2">Status</th>
                  <th class="px-4 py-2">Expires</th>
                </tr>
              </thead>
              <tbody>
                @if (ticketsResource.isLoading()) {
                  <tr><td colspan="6" class="px-4 py-8 text-center"><hlm-spinner class="size-4" /></td></tr>
                } @else {
                  @for (t of tickets(); track t.holdId) {
                    <tr class="hover:bg-muted/40 cursor-pointer border-t" (click)="open(t)">
                      <td class="px-4 py-3 font-mono text-xs">{{ t.holdId.slice(0, 8) }}</td>
                      <td class="px-4 py-3">NPR {{ t.lockedAmount | number: '1.2-2' }}</td>
                      <td class="px-4 py-3">NPR {{ t.remainingAmount | number: '1.2-2' }}</td>
                      <td class="text-muted-foreground px-4 py-3">NPR {{ t.settledAmount | number: '1.2-2' }}</td>
                      <td class="px-4 py-3">
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-emerald-600]="t.status === 'ACTIVE'"
                          [class.text-amber-600]="t.status === 'OWED'"
                          [class.text-slate-500]="t.status !== 'ACTIVE' && t.status !== 'OWED'"
                        >{{ t.status }}</span>
                      </td>
                      <td class="text-muted-foreground px-4 py-3">{{ t.expiresAt | date: 'short' }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="text-muted-foreground px-4 py-8 text-center">
                        No tickets{{ status() === 'ALL' ? ' yet' : ' with this status' }}.
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>

          @if (totalPages() > 1) {
            <div class="flex items-center justify-between border-t px-4 py-3">
              <span class="text-muted-foreground text-xs">Page {{ page() + 1 }} of {{ totalPages() }}</span>
              <div class="flex gap-2">
                <button hlmBtn variant="outline" size="sm" [disabled]="page() === 0" (click)="page.set(page() - 1)">
                  Previous
                </button>
                <button
                  hlmBtn
                  variant="outline"
                  size="sm"
                  [disabled]="page() >= totalPages() - 1"
                  (click)="page.set(page() + 1)"
                >
                  Next
                </button>
              </div>
            </div>
          }
        </section>
      }
    </div>
  `,
})
export default class TicketsPage {
  private readonly _tickets = inject(TicketsService);
  private readonly _router = inject(Router);

  protected readonly statuses = STATUSES;
  protected readonly status = signal<string>('ALL');
  protected readonly page = signal(0);

  protected readonly ticketsResource = rxResource({
    params: () => ({ status: this.status(), page: this.page() }),
    stream: ({ params }) =>
      this._tickets.listAll({
        status: params.status === 'ALL' ? undefined : params.status,
        page: params.page,
        size: 20,
      }),
  });

  protected readonly tickets = computed<Ticket[]>(() => this.ticketsResource.value()?.content ?? []);
  protected readonly total = computed(() => this.ticketsResource.value()?.totalElements ?? 0);
  protected readonly totalPages = computed(() => this.ticketsResource.value()?.totalPages ?? 0);

  // Totals describe the page in view, not the whole system — the server pages the data, so
  // summing every ticket would mean pulling all of them just to render four numbers.
  protected readonly activeCount = computed(() => this.tickets().filter((t) => t.status === 'ACTIVE').length);
  protected readonly owedCount = computed(() => this.tickets().filter((t) => t.status === 'OWED').length);
  protected readonly lockedTotal = computed(() =>
    this.tickets()
      .filter((t) => t.status === 'ACTIVE')
      .reduce((sum, t) => sum + Number(t.remainingAmount ?? 0), 0),
  );
  protected readonly spentTotal = computed(() =>
    this.tickets().reduce((sum, t) => sum + Number(t.settledAmount ?? 0), 0),
  );

  /** "ACTIVE" reads as shouting in a filter row; show it the way a person would write it. */
  protected label(s: string): string {
    return s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase();
  }

  protected setStatus(s: string): void {
    this.status.set(s);
    this.page.set(0);
  }

  protected open(t: Ticket): void {
    this._router.navigate(['/tickets', t.holdId]);
  }
}
