import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { WalletsService } from '@core/services/wallets.service';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpFromLine, lucideCheck, lucideCopy, lucideLock, lucideRefreshCw, lucideWallet } from '@ng-icons/lucide';
import { TravelHold } from '@shared/models/wallet';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'yugo-passenger-wallet-page',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInput,
    HlmSpinnerImports,
    HlmTableImports,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideWallet,
      lucideArrowUpFromLine,
      lucideLock,
      lucideRefreshCw,
      lucideCopy,
      lucideCheck,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'wallet.passenger'" class="@container/main flex flex-1 flex-col gap-6">
      <header class="flex flex-col gap-3 border-b pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-2xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" hlmBtn variant="outline" size="sm" (click)="reload()">
            <ng-icon name="lucideRefreshCw" class="mr-1.5" size="14px" />
            {{ t('refresh') }}
          </button>
          <a routerLink="/dashboard" hlmBtn variant="outline" size="sm">{{ t('back') }}</a>
        </div>
      </header>

      <!-- Balance + Top up -->
      <div class="grid grid-cols-1 gap-4 @3xl/main:grid-cols-3">
        <section hlmCard class="@3xl/main:col-span-1">
          <div hlmCardHeader class="flex flex-row items-center justify-between border-b">
            <div class="flex items-center gap-2">
              <ng-icon name="lucideWallet" size="18px" />
              <h2 hlmCardTitle class="text-sm font-medium">{{ t('balance.title') }}</h2>
            </div>
          </div>
          <div hlmCardContent class="pt-4">
            @if (balanceResource.isLoading()) {
              <div class="bg-muted h-9 w-40 animate-pulse rounded"></div>
            } @else if (balanceResource.value(); as bal) {
              <div class="text-4xl font-bold tracking-tight tabular-nums">
                {{ formatCurrency(bal.balance, bal.currency) }}
              </div>
              <p class="text-muted-foreground mt-1 text-xs">{{ t('balance.subtitle') }}</p>
            } @else {
              <div class="text-muted-foreground/60 text-4xl font-bold tracking-tight tabular-nums">
                {{ formatCurrency(0) }}
              </div>
              <p class="text-muted-foreground mt-1 text-xs">{{ t('balance.notActive') }}</p>
            }
          </div>
        </section>

        <section hlmCard class="overflow-hidden @3xl/main:col-span-2">
          <div hlmCardHeader class="flex flex-row items-center justify-between border-b">
            <div class="flex items-center gap-2">
              <ng-icon name="lucideArrowUpFromLine" size="18px" />
              <h2 hlmCardTitle class="text-sm font-medium">{{ t('topup.title') }}</h2>
            </div>
            <!-- Khalti wordmark -->
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white"
              style="background-color: #5c2d91"
            >
              <ng-icon name="lucideWallet" size="13px" />
              Khalti
            </span>
          </div>
          <div hlmCardContent class="pt-4">
            <p class="text-muted-foreground mb-3 text-xs">{{ t('topup.hint') }}</p>

            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-medium">{{ t('topup.amountLabel') }}</label>
              <div class="relative w-full max-w-xs">
                <span
                  class="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium"
                >
                  रु
                </span>
                <input
                  hlmInput
                  type="number"
                  min="1"
                  class="w-full pl-9 text-base font-semibold"
                  [placeholder]="t('topup.amountPlaceholder')"
                  [(ngModel)]="topupAmount"
                  [disabled]="topupBusy()"
                />
              </div>
            </div>

            <div class="mt-3 flex flex-wrap gap-2">
              @for (preset of presets; track preset) {
                <button
                  type="button"
                  class="rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors"
                  [style.background-color]="topupAmount() === preset ? '#5c2d91' : ''"
                  [style.border-color]="topupAmount() === preset ? '#5c2d91' : ''"
                  [class.text-white]="topupAmount() === preset"
                  [class.hover:bg-muted]="topupAmount() !== preset"
                  (click)="topupAmount.set(preset)"
                  [disabled]="topupBusy()"
                >
                  रु {{ preset }}
                </button>
              }
            </div>

            <button
              type="button"
              class="mt-4 flex w-full max-w-xs items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style="background-color: #5c2d91"
              (click)="onTopup()"
              [disabled]="topupBusy() || !topupValid()"
            >
              @if (topupBusy()) {
                <hlm-spinner class="size-4 [&>*]:!border-white [&>*]:!border-t-transparent" />
                {{ t('topup.redirecting') }}
              } @else {
                <ng-icon name="lucideLock" size="14px" />
                {{ t('topup.payWithKhalti') }}
              }
            </button>
            <p class="text-muted-foreground mt-2 text-[11px]">{{ t('topup.secure') }}</p>
          </div>
        </section>
      </div>

      <!-- Travel hold -->
      <section hlmCard>
        <div hlmCardHeader class="flex flex-row items-center gap-2 border-b">
          <ng-icon name="lucideLock" size="18px" />
          <h2 hlmCardTitle class="text-sm font-medium">{{ t('hold.title') }}</h2>
        </div>
        <div hlmCardContent class="pt-4">
          <p class="text-muted-foreground mb-3 text-xs">{{ t('hold.hint') }}</p>
          <div class="flex flex-wrap items-end gap-3">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-medium">{{ t('hold.amountLabel') }}</label>
              <input
                hlmInput
                type="number"
                min="1"
                class="w-40"
                [placeholder]="t('hold.amountPlaceholder')"
                [(ngModel)]="holdAmount"
                [disabled]="holdBusy()"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-medium">{{ t('hold.validityLabel') }}</label>
              <input
                hlmInput
                type="number"
                min="1"
                max="72"
                class="w-32"
                [(ngModel)]="holdValidity"
                [disabled]="holdBusy()"
              />
            </div>
            <button type="button" hlmBtn (click)="onCreateHold()" [disabled]="holdBusy() || !holdValid()">
              @if (holdBusy()) {
                <hlm-spinner class="mr-1.5 size-4" />
              }
              {{ t('hold.submit') }}
            </button>
          </div>

          @if (activeHold(); as hold) {
            <div class="mt-4 rounded-lg border p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span hlmBadge variant="outline">{{ hold.status }}</span>
                  <span class="text-sm font-semibold">{{ formatCurrency(hold.lockedAmount) }}</span>
                </div>
                <span class="text-muted-foreground text-xs">
                  {{ t('hold.expiresAt') }} {{ hold.expiresAt | date: 'short' }}
                </span>
              </div>
              @if (hold.holdToken) {
                <div class="mt-3">
                  <p class="text-muted-foreground mb-1.5 text-xs font-medium">{{ t('hold.tokenLabel') }}</p>
                  <div class="flex items-start gap-2">
                    <code class="bg-muted block max-h-24 flex-1 overflow-auto rounded p-2 text-[11px] break-all">{{
                      hold.holdToken
                    }}</code>
                    <button type="button" hlmBtn variant="outline" size="sm" (click)="copyToken(hold.holdToken!)">
                      <ng-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" size="14px" />
                    </button>
                  </div>
                  <p class="text-muted-foreground mt-1.5 text-xs">{{ t('hold.tokenHint') }}</p>
                </div>
              }
            </div>
          }
        </div>
      </section>

      <!-- Transactions -->
      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-sm font-medium">{{ t('transactions.title') }}</h2>
        </div>
        <div hlmCardContent class="pt-2">
          @if (txResource.isLoading()) {
            <div class="space-y-2 py-4">
              @for (_ of [1, 2, 3, 4, 5]; track $index) {
                <div class="bg-muted h-8 w-full animate-pulse rounded"></div>
              }
            </div>
          } @else if (transactions().length === 0) {
            <p class="text-muted-foreground py-8 text-center text-sm">{{ t('transactions.empty') }}</p>
          } @else {
            <table hlmTable class="w-full">
              <thead>
                <tr hlmTr>
                  <th hlmTh>{{ t('transactions.cols.type') }}</th>
                  <th hlmTh class="text-right">{{ t('transactions.cols.amount') }}</th>
                  <th hlmTh>{{ t('transactions.cols.status') }}</th>
                  <th hlmTh>{{ t('transactions.cols.date') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (tx of transactions(); track tx.id) {
                  <tr hlmTr>
                    <td hlmTd>
                      <span hlmBadge variant="outline">{{ tx.type }}</span>
                    </td>
                    <td hlmTd class="text-right font-medium tabular-nums" [class.text-success]="isCredit(tx.type)">
                      {{ isCredit(tx.type) ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                    </td>
                    <td hlmTd>
                      <span hlmBadge [variant]="tx.status === 'COMPLETED' ? 'default' : 'secondary'">{{ tx.status }}</span>
                    </td>
                    <td hlmTd class="text-muted-foreground text-xs">{{ tx.createdAt | date: 'short' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </section>
    </div>
  `,
})
export default class PassengerWalletPage {
  private readonly _wallets = inject(WalletsService);
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _transloco = inject(TranslocoService);

  private readonly reloadTick = signal(0);

  constructor() {
    const qp = this._route.snapshot.queryParamMap;
    if (qp.get('topup') === 'success') {
      const amount = Number(qp.get('amount'));
      const label = Number.isFinite(amount) ? this.formatCurrency(amount) : '';
      toast.success(this._transloco.translate('wallet.passenger.topup.successToast', { amount: label }));
      // Fresh balance/transactions after webhook credited the wallet.
      this.reload();
      // Strip the one-shot flag so a refresh doesn't re-toast.
      void this._router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }

  protected readonly presets = [100, 200, 500, 1000];

  protected readonly topupAmount = signal<number | null>(null);
  protected readonly topupBusy = signal(false);

  protected readonly holdAmount = signal<number | null>(null);
  protected readonly holdValidity = signal<number>(24);
  protected readonly holdBusy = signal(false);
  protected readonly activeHold = signal<TravelHold | null>(null);
  protected readonly copied = signal(false);

  protected readonly balanceResource = rxResource({
    params: () => ({ tick: this.reloadTick() }),
    stream: () => this._wallets.getBalance().pipe(catchError(() => of(null))),
  });

  protected readonly txResource = rxResource({
    params: () => ({ tick: this.reloadTick() }),
    stream: () => this._wallets.getUserTransactions().pipe(catchError(() => of(null))),
  });

  protected readonly transactions = computed(() => this.txResource.value()?.content ?? []);

  protected readonly topupValid = computed(() => {
    const v = this.topupAmount();
    return v !== null && v > 0;
  });

  protected readonly holdValid = computed(() => {
    const v = this.holdAmount();
    return v !== null && v > 0;
  });

  reload(): void {
    this.reloadTick.update((v) => v + 1);
  }

  async onTopup(): Promise<void> {
    const amount = this.topupAmount();
    if (amount === null || amount <= 0) {
      return;
    }
    this.topupBusy.set(true);
    this._wallets.topup({ amount }).subscribe({
      next: (res) => {
        this.topupBusy.set(false);
        if (res.paymentUrl) {
          toast.success('Redirecting to payment…');
          window.location.href = res.paymentUrl;
        } else {
          toast.success('Top-up initiated');
          this.reload();
        }
      },
      error: () => {
        this.topupBusy.set(false);
        toast.error('Top-up failed');
      },
    });
  }

  onCreateHold(): void {
    const amount = this.holdAmount();
    if (amount === null || amount <= 0) {
      return;
    }
    this.holdBusy.set(true);
    this._wallets.createHold({ amount, validityHours: this.holdValidity() || 24 }).subscribe({
      next: (hold) => {
        this.holdBusy.set(false);
        this.activeHold.set(hold);
        toast.success('Travel hold created');
        this.reload();
      },
      error: () => {
        this.holdBusy.set(false);
        toast.error('Could not create hold. Check available balance.');
      },
    });
  }

  copyToken(token: string): void {
    void navigator.clipboard?.writeText(token).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    });
  }

  isCredit(type: string): boolean {
    return type === 'TOPUP' || type === 'REFUND';
  }

  formatCurrency(amount: number | null | undefined, currency = 'NPR'): string {
    const value = amount ?? 0;
    return `${currency} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
