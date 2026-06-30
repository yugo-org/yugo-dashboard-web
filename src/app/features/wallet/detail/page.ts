import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { WalletsService } from '@core/services/wallets.service';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { EMPTY, catchError, map, of, timeout } from 'rxjs';

@Component({
  selector: 'yugo-wallet-detail-page',
  imports: [DatePipe, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, TranslocoModule],
  template: `
    <div *transloco="let t; prefix: 'wallet.detail'" class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ t('eyebrow') }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ t('title') }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ t('description') }}</p>
            </div>
          </div>
          <a routerLink="/wallets" hlmBtn variant="outline">{{ t('back') }}</a>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-2xl font-semibold">{{ t('summary.title') }}</h2>
          <p hlmCardDescription>{{ t('summary.description') }}</p>
        </div>
        <div hlmCardContent>
          @if (walletResource.isLoading()) {
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              @for (_ of [1,2,3,4,5,6,7,8,9,10]; track $index) {
                <div class="rounded-lg border p-4">
                  <div class="h-3 w-20 animate-pulse rounded bg-muted"></div>
                  <div class="mt-3 h-5 w-32 animate-pulse rounded bg-muted"></div>
                </div>
              }
            </div>
          } @else if (walletResource.value(); as wallet) {
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.userFullName') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.userFullName || t('emptyValue') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.userId') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.userId }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.userPhone') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.userPhone || t('emptyValue') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.userRole') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.userRole || t('emptyValue') }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.balance') }}</p>
                <p class="mt-2 text-base font-semibold">{{ formatCurrency(wallet.balance, wallet.currency) }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.lockedBalance') }}</p>
                <p class="mt-2 text-base font-semibold">{{ formatCurrency(wallet.lockedBalance ?? 0, wallet.currency) }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.currency') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.currency }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.version') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.version }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.createdAt') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.createdAt | date: 'medium' }}</p>
              </div>
              <div class="rounded-lg border p-4">
                <p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.16em]">{{ t('fields.updatedAt') }}</p>
                <p class="mt-2 text-base font-semibold">{{ wallet.updatedAt | date: 'medium' }}</p>
              </div>
            </div>
          } @else {
            <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
          }
        </div>
      </section>
    </div>
  `,
})
export default class WalletDetailPage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _walletsService = inject(WalletsService);

  protected readonly userId = toSignal(this._route.paramMap.pipe(map((params) => params.get('userId') ?? '')));
  protected readonly walletResource = rxResource({
    params: () => this.userId(),
    stream: ({ params }) =>
      params
        ? this._walletsService.getWalletByUserId(params).pipe(
            timeout(12000),
            catchError(() => EMPTY)
          )
        : EMPTY,
  });

  protected formatCurrency(amount: number, currency: string): string {
    return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount)}`;
  }
}
