import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TicketsService } from '../tickets/service/tickets.service';
import { Router, RouterLink } from '@angular/router';

import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideMail, lucidePhone, lucideShieldCheck, lucideUserRound } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { catchError, of, EMPTY } from 'rxjs';

import { TripsService } from '../trips/service/trips.service';
import { PassengerTrip } from '../trips/types';
import { ApiUsersService } from './service/api-user.service';

@Component({
  selector: 'yugo-user-detail-page',
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmSpinnerImports,
    HlmTableImports,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideArrowLeft, lucideMail, lucidePhone, lucideShieldCheck, lucideUserRound })],
  template: `
    <div *transloco="let t; prefix: 'users.detailPage'" class="@container/main flex flex-1 flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div class="flex items-center gap-3">
          <a routerLink="/users" hlmBtn variant="ghost" size="sm">
            <ng-icon name="lucideArrowLeft" />
            {{ t('back') }}
          </a>
          <div>
            <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
            <h1 class="text-xl font-semibold tracking-tight">{{ user()?.fullName || t('title') }}</h1>
          </div>
        </div>
        @if (user(); as profile) {
          <div class="flex flex-wrap items-center gap-2">
            <span hlmBadge variant="outline">{{ profile.role }}</span>
            <span
              hlmBadge
              variant="outline"
              [class.text-emerald-700]="profile.active"
              [class.text-amber-700]="!profile.active"
            >
              {{ profile.active ? t('active') : t('inactive') }}
            </span>
          </div>
        }
      </header>

      @if (userResource.isLoading()) {
        <div class="bg-background text-muted-foreground flex items-center gap-3 rounded-lg border p-6 text-sm">
          <hlm-spinner />
          {{ t('loading') }}
        </div>
      } @else if (user(); as profile) {
        <section class="grid grid-cols-1 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside class="bg-background rounded-lg border p-4">
            <div class="flex items-start gap-4">
              <div class="bg-muted flex size-14 items-center justify-center rounded-full border">
                @if (profile.avatarUrl) {
                  <img [src]="profile.avatarUrl" [alt]="profile.fullName" class="size-14 rounded-full object-cover" />
                } @else {
                  <ng-icon name="lucideUserRound" class="text-muted-foreground size-6" />
                }
              </div>
              <div class="min-w-0">
                <h2 class="truncate text-lg font-semibold">{{ profile.fullName }}</h2>
                <p class="text-muted-foreground truncate text-sm">{{ profile.id }}</p>
              </div>
            </div>

            <div class="mt-5 space-y-3 text-sm">
              <div class="flex items-center gap-2">
                <ng-icon name="lucidePhone" class="text-muted-foreground size-4" />
                <span>{{ profile.phone || '-' }}</span>
              </div>
              <div class="flex items-center gap-2">
                <ng-icon name="lucideMail" class="text-muted-foreground size-4" />
                <span>{{ profile.email || '-' }}</span>
              </div>
              <div class="flex items-center gap-2">
                <ng-icon name="lucideShieldCheck" class="text-muted-foreground size-4" />
                <span>{{ profile.kycStatus || '-' }}</span>
              </div>
            </div>
          </aside>

          <section class="bg-background rounded-lg border">
            <div class="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
              <div class="p-4">
                <h2 class="text-sm font-semibold">{{ t('account') }}</h2>
                <dl class="mt-4 grid grid-cols-1 gap-3 text-sm">
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('role') }}</dt>
                    <dd class="font-medium">{{ profile.role || '-' }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('userType') }}</dt>
                    <dd class="font-medium">{{ profile.userType || '-' }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('createdAt') }}</dt>
                    <dd class="font-medium">{{ formatDate(profile.createdAt) }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('updatedAt') }}</dt>
                    <dd class="font-medium">{{ formatDate(profile.updatedAt) }}</dd>
                  </div>
                </dl>
              </div>

              <div class="p-4">
                <h2 class="text-sm font-semibold">{{ t('verification') }}</h2>
                <dl class="mt-4 grid grid-cols-1 gap-3 text-sm">
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('phoneVerified') }}</dt>
                    <dd class="font-medium">{{ profile.phoneVerified ? t('yes') : t('no') }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('emailVerified') }}</dt>
                    <dd class="font-medium">{{ profile.emailVerified ? t('yes') : t('no') }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('failedAttempts') }}</dt>
                    <dd class="font-medium">{{ profile.failedVerificationAttempts ?? 0 }}</dd>
                  </div>
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{{ t('lockUntil') }}</dt>
                    <dd class="font-medium">{{ formatDate(profile.verificationLockUntil) }}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>
        </section>

        <section class="grid grid-cols-1 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside class="bg-background rounded-lg border p-4">
            <div class="flex items-center justify-between gap-3">
              <h2 class="text-sm font-semibold">{{ t('activeTrip') }}</h2>
              @if (activeTripResource.isLoading()) {
                <hlm-spinner class="size-4" />
              }
            </div>

            @if (activeTrip(); as trip) {
              <dl class="mt-4 grid grid-cols-1 gap-3 text-sm">
                <div>
                  <dt class="text-muted-foreground">{{ t('trip') }}</dt>
                  <dd class="font-mono text-xs break-all">{{ trip.tripId }}</dd>
                </div>
                <div class="flex justify-between gap-4">
                  <dt class="text-muted-foreground">{{ t('status') }}</dt>
                  <dd>
                    <span hlmBadge variant="outline">{{ trip.status }}</span>
                  </dd>
                </div>
                <div class="flex justify-between gap-4">
                  <dt class="text-muted-foreground">{{ t('fare') }}</dt>
                  <dd class="font-medium">{{ formatMoney(trip.discountedFare) }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">{{ t('started') }}</dt>
                  <dd class="font-medium">{{ trip.startedAt | date: 'medium' }}</dd>
                </div>
              </dl>
            } @else {
              <p class="text-muted-foreground mt-4 text-sm">{{ t('noActiveTrip') }}</p>
            }
          </aside>

          <section class="bg-background overflow-hidden rounded-lg border">
            <div class="flex items-center justify-between gap-3 border-b px-4 py-3">
              <h2 class="text-sm font-semibold">{{ t('tripHistory') }}</h2>
              <div class="flex items-center gap-3">
                <span class="text-muted-foreground text-sm">{{ userTrips().length }} of {{ totalUserTrips() }}</span>
                @if (userTripsResource.isLoading()) {
                  <hlm-spinner class="size-4" />
                }
              </div>
            </div>

            <div hlmTableContainer>
              <table hlmTable>
                <thead hlmTHead>
                  <tr hlmTr>
                    <th hlmTh>{{ t('trip') }}</th>
                    <th hlmTh>{{ t('device') }}</th>
                    <th hlmTh>{{ t('status') }}</th>
                    <th hlmTh>{{ t('fare') }}</th>
                    <th hlmTh>{{ t('started') }}</th>
                    <th hlmTh>{{ t('completed') }}</th>
                  </tr>
                </thead>
                <tbody hlmTBody>
                  @for (trip of userTrips(); track trip.tripId) {
                    <tr hlmTr>
                      <td hlmTd class="font-mono text-xs">{{ trip.tripId }}</td>
                      <td hlmTd class="font-mono text-xs">{{ trip.deviceId }}</td>
                      <td hlmTd>
                        <span hlmBadge variant="outline">{{ trip.status }}</span>
                      </td>
                      <td hlmTd>{{ formatMoney(trip.discountedFare) }}</td>
                      <td hlmTd>{{ trip.startedAt | date: 'medium' }}</td>
                      <td hlmTd>{{ trip.completedAt ? (trip.completedAt | date: 'medium') : '-' }}</td>
                    </tr>
                  } @empty {
                    <tr hlmTr>
                      <td hlmTd colspan="6" class="text-muted-foreground py-8 text-center">{{ t('noTrips') }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Tickets: locked wallet value, and whether it came back -->
          @if (profile.role === 'PASSENGER') {
            <section class="bg-background overflow-hidden rounded-lg border">
              <div class="flex items-center justify-between gap-3 border-b px-4 py-3">
                <h2 class="text-sm font-semibold">Travel tickets</h2>
                <div class="flex items-center gap-3">
                  <span class="text-muted-foreground text-sm">{{ totalTickets() }}</span>
                  @if (ticketsResource.isLoading()) {
                    <hlm-spinner class="size-4" />
                  }
                </div>
              </div>

              <div hlmTableContainer>
                <table hlmTable>
                  <thead hlmTHead>
                    <tr hlmTr>
                      <th hlmTh>Ticket</th>
                      <th hlmTh>Locked</th>
                      <th hlmTh>Spent</th>
                      <th hlmTh>Left</th>
                      <th hlmTh>{{ t('status') }}</th>
                      <th hlmTh>Expires</th>
                    </tr>
                  </thead>
                  <tbody hlmTBody>
                    @for (ticket of tickets(); track ticket.holdId) {
                      <tr hlmTr class="hover:bg-muted/40 cursor-pointer" (click)="openTicket(ticket.holdId)">
                        <td hlmTd class="font-mono text-xs">{{ ticket.holdId.slice(0, 8) }}</td>
                        <td hlmTd>{{ formatMoney(ticket.lockedAmount) }}</td>
                        <td hlmTd>{{ formatMoney(ticket.settledAmount) }}</td>
                        <td hlmTd>{{ formatMoney(ticket.remainingAmount) }}</td>
                        <td hlmTd>
                          <span hlmBadge variant="outline">{{ ticket.status }}</span>
                        </td>
                        <td hlmTd>{{ ticket.expiresAt | date: 'medium' }}</td>
                      </tr>
                    } @empty {
                      <tr hlmTr>
                        <td hlmTd colspan="6" class="text-muted-foreground py-8 text-center">
                          This passenger has not bought a travel ticket.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }
        </section>
      } @else {
        <div class="bg-background text-muted-foreground rounded-lg border p-6 text-sm">{{ t('notFound') }}</div>
      }
    </div>
  `,
})
export default class UserDetailPage {
  private readonly _usersService = inject(ApiUsersService);
  private readonly _tripsService = inject(TripsService);
  private readonly _ticketsService = inject(TicketsService);
  private readonly _router = inject(Router);

  public readonly userId = input.required<string>();

  protected readonly userResource = rxResource({
    params: () => this.userId(),
    stream: ({ params }) => this._usersService.getUser(params),
  });

  protected readonly user = computed(() => this.userResource.value() ?? null);

  protected readonly activeTripResource = rxResource({
    params: () => this.userId(),
    stream: ({ params }) => this._tripsService.getActiveTrip(params).pipe(catchError(() => of(null))),
  });

  protected readonly userTripsResource = rxResource({
    params: () => this.userId(),
    stream: ({ params }) =>
      this._tripsService.getUserTrips(params, { page: 0, size: 10, sort: 'startedAt,desc' }).pipe(
        catchError(() =>
          of({
            content: [],
            totalElements: 0,
            totalPages: 1,
            number: 0,
            size: 10,
            first: true,
            last: true,
          })
        )
      ),
  });

  protected readonly activeTrip = computed(() => {
    const trip = this.activeTripResource.value()?.content?.[0] ?? null;
    return this.isPassengerTrip(trip) ? trip : null;
  });

  protected readonly ticketsResource = rxResource({
    params: () => this.userId(),
    stream: ({ params }) =>
      params ? this._ticketsService.listAll({ userId: params, page: 0, size: 20 }) : EMPTY,
  });
  protected readonly tickets = computed(() => this.ticketsResource.value()?.content ?? []);
  protected readonly totalTickets = computed(() => this.ticketsResource.value()?.totalElements ?? 0);

  protected openTicket(holdId: string): void {
    void this._router.navigate(['/tickets', holdId]);
  }

  protected readonly userTrips = computed(() => this.userTripsResource.value()?.content ?? []);
  protected readonly totalUserTrips = computed(() => this.userTripsResource.value()?.totalElements ?? 0);

  protected formatDate(value?: string | null): string {
    if (!value) return '-';
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  }

  protected formatMoney(value: number | null | undefined): string {
    return `Rs. ${Number(value ?? 0).toFixed(2)}`;
  }

  private isPassengerTrip(value: unknown): value is PassengerTrip {
    return !!value && typeof value === 'object' && 'tripId' in value;
  }
}
