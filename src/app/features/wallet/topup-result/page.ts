import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideCircleX, lucideRotateCcw, lucideTriangleAlert, lucideWallet } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

type TopupStatus = 'completed' | 'user_canceled' | 'failed';

@Component({
  selector: 'yugo-topup-result-page',
  imports: [RouterLink, NgIcon, HlmButtonImports, TranslocoModule],
  providers: [provideIcons({ lucideCircleCheck, lucideCircleX, lucideTriangleAlert, lucideRotateCcw, lucideWallet })],
  template: `
    <div
      *transloco="let t; prefix: 'wallet.topupResult'"
      class="bg-muted/30 flex min-h-dvh w-full items-center justify-center p-4"
    >
      <div class="bg-background w-full max-w-md rounded-2xl border p-8 text-center shadow-sm">
        <!-- Khalti wordmark -->
        <span
          class="mb-6 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
          style="background-color: #5c2d91"
        >
          <ng-icon name="lucideWallet" size="13px" />
          Khalti
        </span>

        <!-- Status icon -->
        <div class="mb-4 flex justify-center">
          @switch (status()) {
            @case ('completed') {
              <div class="bg-success/10 text-success flex size-16 items-center justify-center rounded-full">
                <ng-icon name="lucideCircleCheck" size="36px" />
              </div>
            }
            @case ('user_canceled') {
              <div class="flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <ng-icon name="lucideCircleX" size="36px" />
              </div>
            }
            @default {
              <div class="bg-destructive/10 text-destructive flex size-16 items-center justify-center rounded-full">
                <ng-icon name="lucideTriangleAlert" size="36px" />
              </div>
            }
          }
        </div>

        <h1 class="text-xl font-semibold tracking-tight">{{ t(status() + '.title') }}</h1>

        @if (status() === 'completed' && amountNpr() !== null) {
          <p class="mt-2 text-3xl font-bold tabular-nums" style="color: #5c2d91">
            {{ formatCurrency(amountNpr()) }}
          </p>
          <p class="text-muted-foreground mt-1 text-sm">{{ t('completed.subtitle') }}</p>
        } @else {
          <p class="text-muted-foreground mt-2 text-sm">{{ t(status() + '.subtitle') }}</p>
        }

        @if (orderId()) {
          <p class="text-muted-foreground/70 mt-4 font-mono text-[11px] break-all">{{ t('orderRef') }}: {{ orderId() }}</p>
        }

        <div class="mt-8 flex flex-col gap-2">
          @if (status() === 'completed') {
            <a routerLink="/wallets" [queryParams]="{ topup: 'success', amount: amountNpr() }" hlmBtn class="w-full">
              <ng-icon name="lucideWallet" class="mr-1.5" size="15px" />
              {{ t('goToWallet') }}
            </a>
          } @else {
            <a routerLink="/wallets" hlmBtn class="w-full text-white hover:opacity-90" style="background-color: #5c2d91">
              <ng-icon name="lucideRotateCcw" class="mr-1.5" size="15px" />
              {{ t('tryAgain') }}
            </a>
          }
          <a routerLink="/dashboard" hlmBtn variant="ghost" class="w-full">{{ t('backToDashboard') }}</a>
        </div>
      </div>
    </div>
  `,
})
export default class TopupResultPage {
  private readonly _route = inject(ActivatedRoute);

  private readonly params = this._route.snapshot.queryParamMap;

  protected readonly status = computed<TopupStatus>(() => {
    const raw = this.params.get('status');
    if (raw === 'completed' || raw === 'user_canceled' || raw === 'failed') {
      return raw;
    }
    return 'failed';
  });

  protected readonly amountNpr = computed<number | null>(() => {
    const raw = this.params.get('amount');
    if (!raw) {
      return null;
    }
    const paisa = Number(raw);
    return Number.isFinite(paisa) ? paisa / 100 : null;
  });

  protected readonly orderId = computed(() => this.params.get('purchase_order_id'));

  formatCurrency(amount: number | null): string {
    const value = amount ?? 0;
    return `रु ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
