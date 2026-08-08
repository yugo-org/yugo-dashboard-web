import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { ErrorState } from '@shared/components/error-state/error-state';
import { TicketsService } from './service/tickets.service';

@Component({
  selector: 'adm-ticket-detail-page',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    ErrorState,
  ],
  providers: [provideIcons({ lucideChevronLeft })],
  template: `
    <div class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4">
      <a routerLink="/tickets" hlmBtn variant="ghost" size="sm" class="text-muted-foreground -ml-2 self-start">
        <ng-icon name="lucideChevronLeft" class="mr-1" />
        All tickets
      </a>

      @if (ticketResource.error()) {
        <adm-error-state (retry)="ticketResource.reload()" />
      } @else if (ticketResource.isLoading() && !ticket()) {
        <div class="text-muted-foreground flex items-center gap-3 py-16">
          <hlm-spinner class="size-4" />
          Loading ticket…
        </div>
      } @else if (ticket(); as t) {
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="font-mono text-2xl font-semibold tracking-tight">{{ t.holdId.slice(0, 8) }}</h1>
          <span
            hlmBadge
            variant="outline"
            [class.text-emerald-600]="t.status === 'ACTIVE'"
            [class.text-amber-600]="t.status === 'OWED'"
            [class.text-slate-500]="t.status !== 'ACTIVE' && t.status !== 'OWED'"
          >{{ t.status }}</span>
        </div>

        <section hlmCard>
          <dl class="divide-y px-6">
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">Locked</dt>
              <dd class="text-sm font-medium">NPR {{ t.lockedAmount | number: '1.2-2' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">Spent on fares</dt>
              <dd class="text-sm font-medium">NPR {{ t.settledAmount | number: '1.2-2' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">Remaining</dt>
              <dd class="text-sm font-medium">NPR {{ t.remainingAmount | number: '1.2-2' }}</dd>
            </div>
            @if (t.releasedAmount != null) {
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">Returned to wallet</dt>
                <dd class="text-sm font-medium">NPR {{ t.releasedAmount | number: '1.2-2' }}</dd>
              </div>
            }
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">Bought</dt>
              <dd class="text-sm font-medium">{{ t.createdAt ? (t.createdAt | date: 'medium') : '—' }}</dd>
            </div>
            <div class="flex items-center justify-between gap-6 py-3">
              <dt class="text-muted-foreground text-sm">Expires</dt>
              <dd class="text-sm font-medium">{{ t.expiresAt | date: 'medium' }}</dd>
            </div>
            @if (t.userId) {
              <div class="flex items-center justify-between gap-6 py-3">
                <dt class="text-muted-foreground text-sm">Passenger</dt>
                <dd class="text-sm font-medium">
                  <a [routerLink]="['/users', t.userId]" class="underline">View passenger</a>
                </dd>
              </div>
            }
          </dl>
        </section>

        <!-- Where the locked value actually went -->
        <section hlmCard>
          <div class="flex items-center justify-between border-b px-6 py-4">
            <div>
              <h2 class="text-sm font-semibold">Rides paid from this ticket</h2>
              <p class="text-muted-foreground text-xs">Newest first.</p>
            </div>
            <span hlmBadge variant="outline">{{ usageTotal() }}</span>
          </div>

          @if (usageResource.error()) {
            <adm-error-state (retry)="usageResource.reload()" />
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
                  <tr>
                    <th class="px-4 py-2">Boarded</th>
                    <th class="px-4 py-2">Completed</th>
                    <th class="px-4 py-2">Fare</th>
                    <th class="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  @if (usageResource.isLoading()) {
                    <tr><td colspan="4" class="px-4 py-8 text-center"><hlm-spinner class="size-4" /></td></tr>
                  } @else {
                    @for (u of usage(); track u.tripId) {
                      <tr class="border-t">
                        <td class="px-4 py-3">{{ u.startedAt | date: 'short' }}</td>
                        <td class="text-muted-foreground px-4 py-3">
                          {{ u.completedAt ? (u.completedAt | date: 'short') : '—' }}
                        </td>
                        <td class="px-4 py-3">NPR {{ u.discountedFare ?? 0 | number: '1.2-2' }}</td>
                        <td class="text-muted-foreground px-4 py-3">{{ u.status }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="4" class="text-muted-foreground px-4 py-8 text-center">
                          No rides were paid from this ticket.
                        </td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      }
    </div>
  `,
})
export default class TicketDetailPage {
  private readonly _tickets = inject(TicketsService);
  private readonly _route = inject(ActivatedRoute);

  protected readonly holdId = this._route.snapshot.paramMap.get('holdId') ?? '';
  protected readonly page = signal(0);

  protected readonly ticketResource = rxResource({ stream: () => this._tickets.get(this.holdId) });
  protected readonly usageResource = rxResource({
    params: () => ({ page: this.page() }),
    stream: ({ params }) => this._tickets.usage(this.holdId, params.page, 20),
  });

  protected readonly ticket = computed(() => this.ticketResource.value());
  protected readonly usage = computed(() => this.usageResource.value()?.content ?? []);
  protected readonly usageTotal = computed(() => this.usageResource.value()?.totalElements ?? 0);
}
