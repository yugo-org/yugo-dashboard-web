import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ErrorState } from '@shared/components/error-state/error-state';
import { TicketsService } from './service/tickets.service';

@Component({
  selector: 'adm-tickets-page',
  imports: [DatePipe, DecimalPipe, HlmBadgeImports, HlmCardImports, HlmSpinnerImports, ErrorState],
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-primary text-[11px] font-bold tracking-[0.14em] uppercase">Payments</p>
          <h1 class="text-xl font-bold">Travel tickets</h1>
          <p class="text-muted-foreground text-sm">Value passengers locked up front to ride offline.</p>
        </div>
        <span hlmBadge variant="outline">{{ tickets().length }} tickets</span>
      </div>

      <div class="grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        <div>
          <p class="text-2xl font-semibold tracking-tight">{{ activeCount() }}</p>
          <p class="text-muted-foreground text-sm">Active</p>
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
                <th class="px-4 py-2">Status</th>
                <th class="px-4 py-2">Expires</th>
              </tr>
            </thead>
            <tbody>
              @if (ticketsResource.isLoading()) {
                <tr><td colspan="5" class="px-4 py-8 text-center"><hlm-spinner class="size-4" /></td></tr>
              } @else {
                @for (t of tickets(); track t.holdId) {
                  <tr class="border-t">
                    <td class="px-4 py-3 font-mono text-xs">{{ t.holdId.slice(0, 8) }}</td>
                    <td class="px-4 py-3">NPR {{ t.lockedAmount | number: '1.2-2' }}</td>
                    <td class="px-4 py-3">NPR {{ t.remainingAmount | number: '1.2-2' }}</td>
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
                  <tr><td colspan="5" class="text-muted-foreground px-4 py-8 text-center">No tickets yet.</td></tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>
      }
    </div>
  `,
})
export default class TicketsPage {
  private readonly _tickets = inject(TicketsService);

  protected readonly ticketsResource = rxResource({ stream: () => this._tickets.listAll() });
  protected readonly tickets = computed(() => this.ticketsResource.value() ?? []);

  protected readonly activeCount = computed(
    () => this.tickets().filter((t) => t.status === 'ACTIVE').length,
  );
  protected readonly owedCount = computed(
    () => this.tickets().filter((t) => t.status === 'OWED').length,
  );
  protected readonly lockedTotal = computed(() =>
    this.tickets()
      .filter((t) => t.status === 'ACTIVE')
      .reduce((sum, t) => sum + Number(t.remainingAmount ?? 0), 0),
  );
  protected readonly spentTotal = computed(() =>
    this.tickets().reduce((sum, t) => sum + Number(t.settledAmount ?? 0), 0),
  );
}
