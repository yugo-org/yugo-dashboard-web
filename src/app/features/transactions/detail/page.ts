import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { WalletsService } from '@core/services/wallets.service';
import { TranslocoModule } from '@jsverse/transloco';
import { ErrorState } from '@shared/components/error-state/error-state';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { timeout } from 'rxjs';

@Component({
  selector: 'yugo-transaction-detail-page',
  imports: [DatePipe, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, ErrorState, TranslocoModule],
  template: `
    <div *transloco="let t; prefix: 'transactions.detail'" class="flex flex-1 flex-col gap-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold tracking-tight">{{ t('title') }}</h1>
        <a routerLink="../" hlmBtn variant="outline">{{ t('back') }}</a>
      </div>

      @if (transactionResource.error()) {
        <adm-error-state (retry)="transactionResource.reload()" />
      } @else if (transactionResource.isLoading()) {
        <p class="text-muted-foreground">{{ t('loading') }}</p>
      } @else if (transaction(); as tx) {
        <section hlmCard>
          <div hlmCardHeader class="border-b">
            <h2 hlmCardTitle>{{ tx.id }}</h2>
            <p hlmCardDescription>{{ t('createdAt') }}: {{ tx.createdAt | date: 'medium' }}</p>
          </div>
          <div hlmCardContent class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><span class="text-muted-foreground text-sm">{{ t('walletId') }}</span><p>{{ tx.walletId }}</p></div>
            <div><span class="text-muted-foreground text-sm">{{ t('type') }}</span><p><span hlmBadge variant="outline">{{ tx.type }}</span></p></div>
            <div><span class="text-muted-foreground text-sm">{{ t('status') }}</span><p><span hlmBadge variant="outline">{{ tx.status }}</span></p></div>
            <div><span class="text-muted-foreground text-sm">{{ t('amount') }}</span><p class="font-medium">{{ formatCurrency(tx.amount) }}</p></div>
            <div><span class="text-muted-foreground text-sm">{{ t('referenceId') }}</span><p>{{ tx.referenceId || '—' }}</p></div>
            <div><span class="text-muted-foreground text-sm">{{ t('externalId') }}</span><p>{{ tx.externalId || '—' }}</p></div>
            @if (tx.paymentUrl) {
              <div class="sm:col-span-2">
                <span class="text-muted-foreground text-sm">{{ t('paymentUrl') }}</span>
                <p><a [href]="tx.paymentUrl" target="_blank" class="text-primary underline">{{ tx.paymentUrl }}</a></p>
              </div>
            }
            <div><span class="text-muted-foreground text-sm">{{ t('updatedAt') }}</span><p>{{ tx.updatedAt | date: 'medium' }}</p></div>
          </div>
        </section>
      } @else {
        <p class="text-destructive">{{ t('notFound') }}</p>
      }
    </div>
  `,
})
export default class TransactionDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _walletsService = inject(WalletsService);

  protected readonly transactionResource = rxResource({
    params: () => ({ id: this._route.snapshot.paramMap.get('transactionId')! }),
    stream: ({ params }) =>
      this._walletsService.getTransaction(params.id).pipe(timeout(12000)),
  });

  protected readonly transaction = computed(() => this.transactionResource.value());

  protected formatCurrency(amount: number): string {
    return `NPR ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }
}