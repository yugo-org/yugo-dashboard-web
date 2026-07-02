import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeX, lucideExternalLink, lucideFileText, lucideShieldCheck, lucideX } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

import { ApiUsersService } from '../service/api-user.service';
import { VerificationRequest, VerificationStatus } from '../types';

type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

@Component({
  selector: 'yugo-verification-page',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTableImports,
    HlmTextareaImports,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideBadgeX, lucideShieldCheck, lucideFileText, lucideExternalLink, lucideX })],
  template: `
    <div *transloco="let t; prefix: 'users.verification'" class="@container/main flex flex-1 flex-col gap-4">
      <header class="flex flex-col gap-3 border-b pb-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
          <h1 class="text-xl font-semibold tracking-tight">{{ t('title') }}</h1>
        </div>
        <a routerLink="/users" hlmBtn variant="outline" size="sm">{{ t('back') }}</a>
      </header>

      <!-- Filter tabs -->
      <nav class="bg-background flex w-fit flex-wrap rounded-md border p-1 text-sm">
        @for (f of filters; track f) {
          <button
            type="button"
            class="rounded px-3 py-1.5 font-medium transition-colors"
            [class.bg-primary]="statusFilter() === f"
            [class.text-primary-foreground]="statusFilter() === f"
            [class.text-muted-foreground]="statusFilter() !== f"
            (click)="statusFilter.set(f)"
          >
            {{ t('filters.' + f) }}
            <span class="ml-1 tabular-nums opacity-70">{{ countFor(f) }}</span>
          </button>
        }
      </nav>

      <div class="flex flex-col gap-4 xl:flex-row">
        <!-- List -->
        <section hlmCard class="flex-1">
          <div hlmCardContent class="p-0">
            @if (resource.isLoading() && !requests().length) {
              <div class="text-muted-foreground flex items-center gap-3 px-6 py-10 text-sm">
                <hlm-spinner class="size-4" />
                {{ t('loading') }}
              </div>
            } @else {
              <div hlmTableContainer>
                <table hlmTable class="w-full">
                  <thead hlmTHead>
                    <tr hlmTr>
                      <th hlmTh>{{ t('cols.type') }}</th>
                      <th hlmTh>{{ t('cols.documents') }}</th>
                      <th hlmTh>{{ t('cols.status') }}</th>
                      <th hlmTh>{{ t('cols.created') }}</th>
                      <th hlmTh class="text-right">{{ t('cols.actions') }}</th>
                    </tr>
                  </thead>
                  <tbody hlmTBody>
                    @for (req of filteredRequests(); track req.requestId) {
                      <tr
                        hlmTr
                        class="hover:bg-muted/40 cursor-pointer"
                        [class.bg-muted]="selected()?.requestId === req.requestId"
                        (click)="select(req)"
                      >
                        <td hlmTd>
                          <span hlmBadge variant="outline">{{ req.requestType }}</span>
                        </td>
                        <td hlmTd class="text-muted-foreground text-xs">{{ req.documents.length }} {{ t('docs') }}</td>
                        <td hlmTd>
                          <span hlmBadge [variant]="statusVariant(req.status)">{{ t('status.' + req.status) }}</span>
                        </td>
                        <td hlmTd class="text-muted-foreground text-xs">{{ req.createdAt | date: 'medium' }}</td>
                        <td hlmTd class="text-right">
                          @if (req.status === 'PENDING') {
                            <button
                              type="button"
                              hlmBtn
                              size="sm"
                              variant="outline"
                              (click)="select(req); $event.stopPropagation()"
                            >
                              {{ t('review') }}
                            </button>
                          } @else {
                            <span class="text-muted-foreground text-xs">—</span>
                          }
                        </td>
                      </tr>
                    } @empty {
                      <tr hlmTr>
                        <td hlmTd class="text-muted-foreground py-10 text-center" colspan="5">{{ t('empty') }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </section>

        <!-- Review detail -->
        @if (selected(); as req) {
          <aside hlmCard class="h-fit w-full xl:w-96">
            <div hlmCardHeader class="flex flex-row items-center justify-between border-b">
              <h2 hlmCardTitle class="text-sm font-medium">{{ t('detail.title') }}</h2>
              <button type="button" hlmBtn variant="ghost" size="icon-sm" (click)="clear()">
                <ng-icon name="lucideX" size="16px" />
              </button>
            </div>
            <div hlmCardContent class="flex flex-col gap-4 pt-4">
              <div class="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p class="text-muted-foreground text-[11px] tracking-wide uppercase">{{ t('cols.type') }}</p>
                  <p class="mt-1 font-medium">{{ req.requestType }}</p>
                </div>
                <div>
                  <p class="text-muted-foreground text-[11px] tracking-wide uppercase">{{ t('cols.status') }}</p>
                  <span hlmBadge [variant]="statusVariant(req.status)" class="mt-1">{{ t('status.' + req.status) }}</span>
                </div>
                <div class="col-span-2">
                  <p class="text-muted-foreground text-[11px] tracking-wide uppercase">{{ t('cols.created') }}</p>
                  <p class="mt-1 font-medium">{{ req.createdAt | date: 'medium' }}</p>
                </div>
              </div>

              <div>
                <p class="text-muted-foreground mb-2 text-[11px] tracking-wide uppercase">{{ t('cols.documents') }}</p>
                <ul class="flex flex-col gap-2">
                  @for (doc of req.documents; track doc.docId) {
                    <li class="flex items-center justify-between rounded-lg border p-2.5">
                      <div class="flex items-center gap-2">
                        <ng-icon name="lucideFileText" class="text-muted-foreground" size="16px" />
                        <span class="text-sm font-medium">{{ doc.docType }}</span>
                      </div>
                      @if (doc.s3Path) {
                        <a [href]="doc.s3Path" target="_blank" rel="noopener" hlmBtn variant="outline" size="sm">
                          <ng-icon name="lucideExternalLink" class="mr-1" size="14px" />
                          {{ t('detail.view') }}
                        </a>
                      }
                    </li>
                  }
                </ul>
              </div>

              @if (req.status === 'PENDING') {
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-medium">{{ t('detail.remarksLabel') }}</label>
                  <textarea
                    hlmTextarea
                    rows="3"
                    [placeholder]="t('detail.remarksPlaceholder')"
                    [(ngModel)]="remarks"
                    [disabled]="busy()"
                  ></textarea>
                </div>

                <div class="flex items-center gap-2">
                  <button type="button" hlmBtn class="flex-1" (click)="review(req, true)" [disabled]="busy()">
                    @if (busy()) {
                      <hlm-spinner class="mr-1.5 size-4" />
                    } @else {
                      <ng-icon name="lucideShieldCheck" class="mr-1.5" size="14px" />
                    }
                    {{ t('detail.approve') }}
                  </button>
                  <button
                    type="button"
                    hlmBtn
                    variant="destructive"
                    class="flex-1"
                    (click)="review(req, false)"
                    [disabled]="busy()"
                  >
                    <ng-icon name="lucideBadgeX" class="mr-1.5" size="14px" />
                    {{ t('detail.reject') }}
                  </button>
                </div>
              } @else {
                <p class="text-muted-foreground text-sm">{{ t('detail.reviewed') }}</p>
              }
            </div>
          </aside>
        }
      </div>
    </div>
  `,
})
export default class VerificationPage {
  private readonly _apiUsersService = inject(ApiUsersService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly filters: StatusFilter[] = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];
  protected readonly statusFilter = signal<StatusFilter>('PENDING');
  protected readonly selected = signal<VerificationRequest | null>(null);
  protected readonly remarks = signal('');
  protected readonly busy = signal(false);

  protected readonly resource = rxResource({
    stream: () => this._apiUsersService.getVerificationRequests(),
  });

  protected readonly requests = computed(() => this.resource.value() ?? []);

  protected readonly filteredRequests = computed(() => {
    const filter = this.statusFilter();
    const all = this.requests();
    return filter === 'ALL' ? all : all.filter((r) => r.status === filter);
  });

  countFor(filter: StatusFilter): number {
    const all = this.requests();
    return filter === 'ALL' ? all.length : all.filter((r) => r.status === filter).length;
  }

  statusVariant(status: VerificationStatus): 'default' | 'secondary' | 'outline' {
    if (status === 'APPROVED') return 'default';
    if (status === 'PENDING') return 'secondary';
    return 'outline';
  }

  select(req: VerificationRequest): void {
    this.selected.set(req);
    this.remarks.set('');
  }

  clear(): void {
    this.selected.set(null);
  }

  review(req: VerificationRequest, approved: boolean): void {
    this.busy.set(true);
    this._apiUsersService
      .reviewVerificationRequest(req.requestId, { approved, remarks: this.remarks().trim() || undefined })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          toast.success(approved ? 'Request approved' : 'Request rejected');
          this.clear();
          this.resource.reload();
        },
        error: () => {
          this.busy.set(false);
          toast.error('Failed to submit review');
        },
      });
  }
}
