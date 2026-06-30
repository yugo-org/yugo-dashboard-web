import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeX, lucideShieldCheck } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { toast } from '@spartan-ng/brain/sonner';

import { VerificationRequest } from '../types';
import { ApiUsersService } from '../service/api-user.service';

@Component({
  selector: 'yugo-verification-page',
  imports: [DatePipe, RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSpinnerImports, HlmTableImports, TranslocoModule],
  providers: [provideIcons({ lucideBadgeX, lucideShieldCheck })],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Verification</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">Verification Requests</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">
                KYC document submissions awaiting or already reviewed.
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ verificationRequests().length }} requests</span>
            <a routerLink="../" hlmBtn variant="outline">Back to Users</a>
          </div>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 hlmCardTitle class="text-2xl font-semibold">Requests</h2>
              <p hlmCardDescription>Approve or reject pending KYC submissions.</p>
            </div>
            @if (verificationResource.isLoading()) {
              <hlm-spinner />
            }
          </div>
        </div>

        <div hlmCardContent class="p-0">
          @if (verificationResource.isLoading() && !verificationRequests().length) {
            <div class="flex items-center gap-3 px-6 py-8 text-sm text-muted-foreground">
              <hlm-spinner />
              Loading verification requests...
            </div>
          } @else {
            <div hlmTableContainer>
              <table hlmTable>
                <thead hlmTHead>
                  <tr hlmTr>
                    <th hlmTh>Request ID</th>
                    <th hlmTh>Type</th>
                    <th hlmTh>Documents</th>
                    <th hlmTh>Status</th>
                    <th hlmTh>Created</th>
                    <th hlmTh class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody hlmTBody>
                  @for (req of verificationRequests(); track req.requestId) {
                    <tr hlmTr>
                      <td hlmTd class="font-mono text-xs">{{ req.requestId }}</td>
                      <td hlmTd>
                        <span hlmBadge variant="outline">{{ req.requestType }}</span>
                      </td>
                      <td hlmTd>
                        <div class="flex flex-col gap-1">
                          @for (doc of req.documents; track doc.docId) {
                            <span class="text-muted-foreground text-xs">{{ doc.docType }}</span>
                          }
                        </div>
                      </td>
                      <td hlmTd>
                        <span
                          hlmBadge
                          variant="outline"
                          [class.text-amber-700]="req.status === 'PENDING'"
                          [class.text-emerald-700]="req.status === 'APPROVED'"
                          [class.text-red-700]="req.status === 'REJECTED'"
                        >
                          {{ req.status }}
                        </span>
                      </td>
                      <td hlmTd>{{ req.createdAt | date: 'medium' }}</td>
                      <td hlmTd>
                        <div class="flex justify-end gap-2">
                          @if (req.status === 'PENDING') {
                            <button type="button" hlmBtn size="sm" variant="outline" (click)="approveRequest(req)">
                              <ng-icon name="lucideShieldCheck" class="mr-1 size-4" />
                              Approve
                            </button>
                            <button type="button" hlmBtn size="sm" variant="outline" class="text-destructive" (click)="rejectRequest(req)">
                              <ng-icon name="lucideBadgeX" class="mr-1 size-4" />
                              Reject
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr hlmTr>
                      <td hlmTd class="py-8 text-center text-muted-foreground" colspan="6">
                        No verification requests found.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export default class VerificationPage {
  private readonly _apiUsersService = inject(ApiUsersService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly verificationResource = rxResource({
    stream: () => this._apiUsersService.getVerificationRequests(),
  });
  protected readonly verificationRequests = computed(() => this.verificationResource.value() ?? []);

  protected approveRequest(req: VerificationRequest): void {
    this.reviewRequest(req, true);
  }

  protected rejectRequest(req: VerificationRequest): void {
    this.reviewRequest(req, false);
  }

  private reviewRequest(req: VerificationRequest, approved: boolean): void {
    const remarks = window.prompt(approved ? 'Approval remarks (optional)' : 'Rejection remarks (optional)') ?? '';
    this._apiUsersService
      .reviewVerificationRequest(req.requestId, { approved, remarks })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          toast.success(approved ? 'Verification request approved' : 'Verification request rejected');
          this.verificationResource.reload();
        },
        error: () => {
          toast.error('Failed to submit verification review');
        },
      });
  }
}