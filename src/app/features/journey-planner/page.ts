import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';

import { JourneyPlannerService } from '@core/services/journey-planner.service';
import { PlaceSearchResult, PlaceSearchService } from '@core/services/place-search.service';
import { StopsService } from '@core/services/stops.service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeftRight,
  lucideArrowRight,
  lucideBus,
  lucideClock3,
  lucideFootprints,
  lucideLocateFixed,
  lucideMapPin,
  lucidePanelLeftOpen,
  lucideRoute,
  lucideSearch,
  lucideShare2,
  lucideX,
} from '@ng-icons/lucide';
import { Journey, JourneyLeg, JourneyLegType, JourneyPreference } from '@shared/models/journey';
import { Stop } from '@shared/models/route-stop';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { catchError, forkJoin, map, of } from 'rxjs';

import { RoutesService } from '../routes-stops/service/routes.service';
import { StopSelectionMap } from './components/stop-selection-map';

type SelectionRole = 'origin' | 'destination';

const PREFERENCES: JourneyPreference[] = ['FASTEST', 'CHEAPEST', 'FEWEST_TRANSFERS', 'BALANCED'];

@Component({
  selector: 'yugo-journey-planner-page',
  imports: [
    NgIcon,
    FormsModule,
    HlmBadgeImports,
    HlmButtonImports,
    HlmInput,
    HlmSpinnerImports,
    StopSelectionMap,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideArrowLeftRight,
      lucideArrowRight,
      lucideBus,
      lucideClock3,
      lucideFootprints,
      lucideMapPin,
      lucideLocateFixed,
      lucidePanelLeftOpen,
      lucideRoute,
      lucideSearch,
      lucideShare2,
      lucideX,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'journeyPlanner.page'" class="@container/main flex flex-1 flex-col">
      <section
        class="grid grid-cols-1 gap-4 transition-[grid-template-columns]"
        [class.md:grid-cols-[340px_minmax(0,1fr)]]="!sidebarCollapsed()"
        [class.md:grid-cols-[56px_minmax(0,1fr)]]="sidebarCollapsed()"
      >
        <aside class="bg-background flex max-h-none flex-col rounded-lg border md:max-h-[calc(100vh-120px)]">
          @if (sidebarCollapsed()) {
            <div class="flex h-full flex-row items-center justify-center gap-2 p-2 md:min-h-80 md:flex-col md:justify-start">
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="ghost"
                class="hover:border-border hover:bg-muted hover:shadow-sm"
                [title]="t('selection.expand')"
                (click)="sidebarCollapsed.set(false)"
              >
                <ng-icon name="lucidePanelLeftOpen" class="size-4" />
              </button>
              <div class="bg-border h-6 w-px md:h-px md:w-6"></div>
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="ghost"
                class="hover:border-border hover:bg-emerald-500/10 hover:shadow-sm"
                [title]="t('selection.origin') + ': ' + (originStop()?.name || '-')"
                (click)="sidebarCollapsed.set(false)"
              >
                <ng-icon name="lucideMapPin" class="size-4 text-emerald-600" />
              </button>
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="ghost"
                class="hover:border-border hover:bg-destructive/10 hover:shadow-sm"
                [title]="t('selection.destination') + ': ' + (destinationStop()?.name || '-')"
                (click)="sidebarCollapsed.set(false)"
              >
                <ng-icon name="lucideMapPin" class="text-destructive size-4" />
              </button>
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                variant="ghost"
                class="hover:border-border hover:bg-muted hover:shadow-sm"
                [title]="t('preference.label') + ': ' + t('preference.options.' + preference())"
                (click)="sidebarCollapsed.set(false)"
              >
                <ng-icon name="lucideClock3" class="size-4" />
              </button>
              <button
                type="button"
                hlmBtn
                size="icon-sm"
                class="ms-4 md:ms-0 md:mt-auto"
                [title]="t('actions.find')"
                [disabled]="!canSubmit() || isLoading()"
                (click)="planJourney()"
              >
                @if (isLoading()) {
                  <hlm-spinner class="size-4" />
                } @else {
                  <ng-icon name="lucideRoute" />
                }
              </button>
            </div>
          } @else {
            <div class="border-b p-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-muted-foreground text-[11px] font-bold tracking-[0.14em] uppercase">{{ t('eyebrow') }}</p>
                  <h1 class="text-xl font-semibold tracking-tight">{{ t('title') }}</h1>
                </div>
                <button
                  type="button"
                  hlmBtn
                  size="sm"
                  variant="outline"
                  class="h-8 px-2"
                  [disabled]="!originStop() && !destinationStop()"
                  (click)="swapStops()"
                >
                  <ng-icon name="lucideArrowLeftRight" class="size-3.5" />
                  {{ t('selection.swapShort') }}
                </button>
              </div>
            </div>

            <div class="flex min-h-0 flex-1 flex-col gap-4 p-4">
              <div class="space-y-2">
                <div
                  class="hover:border-primary/40 flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left transition"
                  [class.border-primary]="activeSelection() === 'origin'"
                  [class.bg-primary/5]="activeSelection() === 'origin'"
                  (click)="activeSelection.set('origin')"
                >
                  <span class="text-muted-foreground w-10 shrink-0 text-[11px] font-bold tracking-[0.08em] uppercase">
                    {{ t('selection.origin') }}
                  </span>
                  <input
                    class="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm font-medium outline-none"
                    [ngModel]="originPlaceQuery()"
                    (focus)="activeSelection.set('origin')"
                    (ngModelChange)="onPlaceQueryChange('origin', $event)"
                    (keydown.enter)="searchPlaces('origin'); $event.preventDefault()"
                    [placeholder]="originStop() ? '' : t('selection.originEmpty')"
                  />
                  <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground"
                    (click)="searchPlaces('origin'); $event.stopPropagation()"
                  >
                    <ng-icon name="lucideSearch" class="size-4" />
                  </button>
                  @if (originStop()) {
                    <ng-icon
                      name="lucideX"
                      class="text-muted-foreground size-3.5"
                      (click)="clearSelection('origin'); $event.stopPropagation()"
                    />
                  }
                </div>
                <button
                  type="button"
                  class="text-muted-foreground hover:text-foreground ml-auto flex items-center gap-1.5 text-xs font-medium"
                  [disabled]="resolvingCoordinates() === 'origin'"
                  (click)="useCurrentLocation('origin')"
                >
                  @if (resolvingCoordinates() === 'origin') {
                    <hlm-spinner class="size-3.5" />
                  } @else {
                    <ng-icon name="lucideLocateFixed" class="size-3.5" />
                  }
                  {{ t('selection.currentLocation') }}
                </button>
                @if (originHint()) {
                  <p class="text-muted-foreground truncate pl-1 text-[11px]">{{ originHint() }}</p>
                }

                <div
                  class="hover:border-primary/40 flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left transition"
                  [class.border-primary]="activeSelection() === 'destination'"
                  [class.bg-primary/5]="activeSelection() === 'destination'"
                  (click)="activeSelection.set('destination')"
                >
                  <span class="text-muted-foreground w-10 shrink-0 text-[11px] font-bold tracking-[0.08em] uppercase">
                    {{ t('selection.destination') }}
                  </span>
                  <input
                    class="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm font-medium outline-none"
                    [ngModel]="destinationPlaceQuery()"
                    (focus)="activeSelection.set('destination')"
                    (ngModelChange)="onPlaceQueryChange('destination', $event)"
                    (keydown.enter)="searchPlaces('destination'); $event.preventDefault()"
                    [placeholder]="destinationStop() ? '' : t('selection.destinationEmpty')"
                  />
                  <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground"
                    (click)="searchPlaces('destination'); $event.stopPropagation()"
                  >
                    <ng-icon name="lucideSearch" class="size-4" />
                  </button>
                  @if (destinationStop()) {
                    <ng-icon
                      name="lucideX"
                      class="text-muted-foreground size-3.5"
                      (click)="clearSelection('destination'); $event.stopPropagation()"
                    />
                  }
                </div>
                <button
                  type="button"
                  class="text-muted-foreground hover:text-foreground ml-auto flex items-center gap-1.5 text-xs font-medium"
                  [disabled]="resolvingCoordinates() === 'destination'"
                  (click)="useCurrentLocation('destination')"
                >
                  @if (resolvingCoordinates() === 'destination') {
                    <hlm-spinner class="size-3.5" />
                  } @else {
                    <ng-icon name="lucideLocateFixed" class="size-3.5" />
                  }
                  {{ t('selection.currentLocation') }}
                </button>
                @if (destinationHint()) {
                  <p class="text-muted-foreground truncate pl-1 text-[11px]">{{ destinationHint() }}</p>
                }
              </div>

              @if (journeys().length) {
                <div
                  class="text-muted-foreground flex min-h-0 flex-1 items-center justify-center rounded-md border px-4 py-8 text-center text-sm"
                >
                  {{ t('results.mapPanelHint') }}
                </div>
              } @else {
                <div class="min-h-0 flex-1 overflow-auto rounded-md border">
                  <div class="bg-background sticky top-0 z-10 flex items-center justify-between border-b px-3 py-2">
                    <span class="text-xs font-semibold">{{
                      t('places.title', { target: t('selection.' + activeSelection()) })
                    }}</span>
                    @if (isPlaceSearchLoading()) {
                      <hlm-spinner class="size-4" />
                    } @else {
                      <span class="text-muted-foreground text-xs">{{
                        t('places.count', { count: placeResults().length })
                      }}</span>
                    }
                  </div>

                  <div class="divide-y">
                    @for (place of placeResults(); track place.place_id) {
                      <button
                        type="button"
                        class="hover:bg-muted/60 flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition"
                        [disabled]="resolvingPlaceId() === place.place_id"
                        (click)="selectPlace(place)"
                      >
                        <ng-icon name="lucideMapPin" class="text-muted-foreground size-4 shrink-0" />
                        <span class="min-w-0 flex-1">
                          <span class="block truncate font-medium">{{ placeTitle(place) }}</span>
                          <span class="text-muted-foreground block truncate text-xs">{{ placeSubtitle(place) }}</span>
                        </span>
                        @if (resolvingPlaceId() === place.place_id) {
                          <hlm-spinner class="size-4" />
                        }
                      </button>
                    } @empty {
                      <div class="text-muted-foreground px-3 py-8 text-center text-sm">
                        {{ activePlaceQuery().trim().length < 3 ? t('places.hint') : t('places.empty') }}
                      </div>
                    }
                  </div>
                </div>
              }

              <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t pt-4">
                <select hlmInput class="h-9 text-sm" [ngModel]="preference()" (ngModelChange)="preference.set($event)">
                  @for (pref of PREFERENCES; track pref) {
                    <option [value]="pref">{{ t('preference.options.' + pref) }}</option>
                  }
                </select>
                <button
                  type="button"
                  hlmBtn
                  class="h-9 px-4"
                  [disabled]="!canSubmit() || isLoading()"
                  (click)="planJourney()"
                >
                  @if (isLoading()) {
                    <hlm-spinner class="mr-2 size-4" />
                  } @else {
                    <ng-icon name="lucideRoute" class="mr-2 size-4" />
                  }
                  {{ t('actions.find') }}
                </button>
              </div>
            </div>
          }
        </aside>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="bg-background relative overflow-hidden rounded-lg border p-2">
            <div
              class="bg-background/95 absolute top-4 left-14 z-500 max-w-[calc(100%-8rem)] rounded-md border px-3 py-1.5 shadow-sm backdrop-blur"
            >
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="text-muted-foreground">{{
                  t('map.description', { target: t('selection.' + activeSelection()) })
                }}</span>
                <span class="rounded-full border px-2 py-0.5 font-medium">{{
                  t('map.badge', { count: mapStops().length })
                }}</span>
              </div>
            </div>
            <yugo-stop-selection-map
              [stops]="mapStops()"
              [journey]="selectedJourney()"
              [routePaths]="routePaths()"
              [activeSelection]="activeSelection()"
              [originStopId]="originStop()?.stopId ?? null"
              [destinationStopId]="destinationStop()?.stopId ?? null"
              [originPoint]="originPoint()"
              [destinationPoint]="destinationPoint()"
              (stopSelected)="selectStop($event.stop, $event.role)"
              (mapPointSelected)="selectMapPoint($event.role, $event.lat, $event.lon)"
            />

            @if (journeys().length) {
              <aside
                class="bg-background/98 z-520 mt-2 flex max-h-[70vh] w-full flex-col overflow-hidden rounded-md border shadow-lg backdrop-blur md:absolute md:top-4 md:right-4 md:mt-0 md:max-h-[calc(100%-2rem)] md:w-[min(360px,calc(100%-2rem))]"
              >
                @if (showJourneyDetail() && selectedJourney(); as journey) {
                  <div class="border-b p-3">
                    <button
                      type="button"
                      class="text-muted-foreground hover:text-foreground mb-2 flex items-center gap-1.5 text-xs font-semibold"
                      (click)="hideJourneyDetail()"
                    >
                      <ng-icon name="lucideArrowRight" class="size-3.5 rotate-180" />
                      {{ t('results.backToResults') }}
                    </button>

                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <p class="text-muted-foreground text-[11px] font-semibold">
                          {{ t('results.option', { number: journey.rank ?? selectedJourneyIndex()! + 1 }) }}
                        </p>
                        <div class="mt-0.5 flex items-end gap-1">
                          <span class="text-2xl font-semibold tracking-tight">{{ journeyDuration(journey) }}</span>
                          <span class="text-muted-foreground pb-0.5 text-xs font-medium">{{ t('results.minutes') }}</span>
                        </div>
                        <p class="text-muted-foreground mt-0.5 text-xs">
                          {{ transferCount(journey) }} {{ t('results.transfers') }} · {{ rideCount(journey) }}
                          {{ t('results.rides') }}
                        </p>
                      </div>
                      <div class="text-right">
                        <p class="text-lg font-semibold">NPR {{ journeyFare(journey).toFixed(0) }}</p>
                        <p class="text-muted-foreground text-[10px] font-bold tracking-[0.08em] uppercase">
                          {{ t('results.totalFare') }}
                        </p>
                        <span hlmBadge variant="outline" class="mt-1.5">{{ journey.confidence || 'DEFAULT' }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="min-h-0 overflow-auto p-3">
                    <div class="relative flex flex-col gap-3">
                      <div class="bg-border absolute top-3 bottom-3 left-3.25 w-px"></div>
                      @for (leg of journey.legs; track $index) {
                        <div class="relative grid grid-cols-[28px_minmax(0,1fr)_auto] gap-2.5">
                          <div class="bg-background z-10 flex size-7 items-center justify-center rounded-full border">
                            <ng-icon [name]="legIcon(leg)" class="text-primary size-3.5" />
                          </div>
                          <div class="min-w-0 pb-1">
                            <div class="flex flex-wrap items-center gap-1.5">
                              <span hlmBadge variant="outline" class="text-[10px]">{{ legType(leg) }}</span>
                              <span class="text-sm font-semibold">{{ legTitle(leg) }}</span>
                              @if (legOperator(leg)) {
                                <span class="text-muted-foreground text-xs">· {{ legOperator(leg) }}</span>
                              }
                            </div>
                            @if (legType(leg) === 'TRANSFER') {
                              <p class="text-muted-foreground mt-0.5 text-xs">
                                {{ t('results.wait') }} {{ waitMinutes(leg) }} {{ t('results.minutes') }}
                              </p>
                            } @else {
                              <p class="mt-0.5 text-xs">
                                <span class="text-muted-foreground">{{ legFrom(leg) }}</span>
                                <ng-icon name="lucideArrowRight" class="text-muted-foreground mx-1 inline-block size-3" />
                                <span class="text-muted-foreground">{{ legTo(leg) }}</span>
                              </p>
                              <div class="bg-muted/30 text-muted-foreground mt-1.5 rounded border px-2 py-1 text-[11px]">
                                {{ legDuration(leg) }} {{ t('results.minutes') }} · NPR {{ legFare(leg).toFixed(0) }}
                                @if (leg.etaTier || leg.etaSource) {
                                  · {{ leg.etaTier || leg.etaSource }}
                                }
                              </div>
                            }
                          </div>
                          <span class="pt-0.5 text-xs font-medium">{{ legDuration(leg) }}m</span>
                        </div>
                      }
                    </div>
                  </div>

                  <div class="border-t p-3">
                    <button type="button" hlmBtn size="sm" class="w-full">
                      <ng-icon name="lucideShare2" class="size-4" />
                      {{ t('results.share') }}
                    </button>
                  </div>
                } @else {
                  <div class="border-b p-3">
                    <div class="flex items-center justify-between gap-3">
                      <div>
                        <p class="text-base font-semibold">{{ t('results.optionsTitle') }}</p>
                        <p class="text-muted-foreground text-xs">
                          {{ t('results.count', { count: journeys().length }) }}
                        </p>
                      </div>
                      <span class="text-muted-foreground text-base font-semibold">{{ journeys().length }}</span>
                    </div>
                  </div>

                  <div class="min-h-0 overflow-auto">
                    <div class="divide-y">
                      @for (journey of journeys(); track $index) {
                        <button
                          type="button"
                          class="hover:bg-muted/60 flex w-full flex-col gap-2 px-3 py-3 text-left transition"
                          [class.bg-primary/10]="selectedJourneyIndex() === $index"
                          (click)="selectJourney($index)"
                        >
                          <div class="flex items-center justify-between gap-3">
                            <span class="text-sm font-semibold">{{
                              t('results.option', { number: journey.rank ?? $index + 1 })
                            }}</span>
                            <span class="rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                              NPR {{ journeyFare(journey).toFixed(0) }}
                            </span>
                          </div>
                          <div class="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
                            <span>{{ journeyDuration(journey) }} {{ t('results.minutes') }}</span>
                            <span>·</span>
                            <span>{{ transferCount(journey) }} {{ t('results.transfers') }}</span>
                            <span>·</span>
                            <span>{{ rideCount(journey) }} {{ t('results.rides') }}</span>
                          </div>
                          <div class="flex items-center gap-1.5 overflow-hidden text-[11px]">
                            @for (leg of rideLegs(journey).slice(0, 4); track $index) {
                              <span class="bg-muted truncate rounded px-1.5 py-0.5 font-medium">{{ legTitle(leg) }}</span>
                            }
                          </div>
                        </button>
                      }
                    </div>
                  </div>
                }
              </aside>
            }
          </section>
        </div>
      </section>
    </div>
  `,
})
export default class JourneyPlannerPage {
  private readonly _journeyPlannerService = inject(JourneyPlannerService);
  private readonly _placeSearchService = inject(PlaceSearchService);
  private readonly _stopsService = inject(StopsService);
  private readonly _routesService = inject(RoutesService);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _appSidebar = inject(HlmSidebarService);

  constructor() {
    // Give the map maximum room: collapse the app sidebar while on this page, restore on leave.
    const wasOpen = this._appSidebar.open();
    if (wasOpen && !this._appSidebar.isMobile()) this._appSidebar.setOpen(false);
    this._destroyRef.onDestroy(() => {
      if (wasOpen) this._appSidebar.setOpen(true);
    });
  }

  protected readonly PREFERENCES = PREFERENCES;

  protected readonly activeSelection = signal<SelectionRole>('origin');
  protected readonly originStop = signal<Stop | null>(null);
  protected readonly destinationStop = signal<Stop | null>(null);
  // Raw points when the user picked a place / map pin / current location (not an exact stop).
  // Sent as coordinates; the backend snaps to the nearest stop and adds access/egress walk legs.
  protected readonly originPoint = signal<{ lat: number; lon: number } | null>(null);
  protected readonly destinationPoint = signal<{ lat: number; lon: number } | null>(null);
  // Small helper line under each field (coords · nearest stop) — context, not a hard selection.
  protected readonly originHint = signal('');
  protected readonly destinationHint = signal('');
  protected readonly originPlaceQuery = signal('');
  protected readonly destinationPlaceQuery = signal('');
  protected readonly placeResults = signal<PlaceSearchResult[]>([]);
  protected readonly isPlaceSearchLoading = signal(false);
  protected readonly resolvingPlaceId = signal<number | null>(null);
  protected readonly resolvingCoordinates = signal<SelectionRole | null>(null);
  protected readonly preference = signal<JourneyPreference>('FASTEST');
  protected readonly isLoading = signal(false);
  protected readonly searched = signal(false);
  protected readonly journeys = signal<Journey[]>([]);
  protected readonly selectedJourneyIndex = signal<number | null>(null);
  protected readonly showJourneyDetail = signal(false);
  protected readonly routePaths = signal<Record<string, string | null>>({});
  protected readonly sidebarCollapsed = signal(false);

  protected readonly mapStops = computed(() => {
    const stopsById = new Map<string, Stop>();
    const origin = this.originStop();
    const destination = this.destinationStop();
    if (origin) stopsById.set(origin.stopId, origin);
    if (destination) stopsById.set(destination.stopId, destination);
    return [...stopsById.values()];
  });
  protected readonly canSubmit = computed(() => {
    const oStop = this.originStop();
    const dStop = this.destinationStop();
    const hasOrigin = !!oStop || !!this.originPoint();
    const hasDest = !!dStop || !!this.destinationPoint();
    if (!hasOrigin || !hasDest) return false;
    // Only two exact stops can be trivially compared for equality; points always allowed.
    if (oStop && dStop && oStop.stopId === dStop.stopId) return false;
    return true;
  });
  // A WeakSet marks walk legs whose real foot-path geometry has already been fetched.
  private readonly _walkLoaded = new WeakSet<JourneyLeg>();
  protected readonly selectedJourney = computed(() => {
    const index = this.selectedJourneyIndex();
    return index == null ? null : (this.journeys()[index] ?? null);
  });
  protected readonly activePlaceQuery = computed(() =>
    this.activeSelection() === 'origin' ? this.originPlaceQuery() : this.destinationPlaceQuery()
  );

  protected selectStop(stop: Stop, role = this.activeSelection()): void {
    this.sidebarCollapsed.set(false);
    if (role === 'origin') {
      if (stop.stopId === this.destinationStop()?.stopId) {
        toast.error('Origin and destination must differ.');
        return;
      }
      this.originStop.set(stop);
      this.originPoint.set(null); // exact stop → drop any free-form point
      this.originHint.set('');
      this.originPlaceQuery.set(stop.name);
      this.activeSelection.set('destination');
      this.clearJourneyResults();
      return;
    }

    if (stop.stopId === this.originStop()?.stopId) {
      toast.error('Origin and destination must differ.');
      return;
    }
    this.destinationStop.set(stop);
    this.destinationPlaceQuery.set(stop.name);
    // Direct stop pick → no free-form point; plan to the exact stop.
    this.destinationPoint.set(null);
    this.destinationHint.set('');
    this.clearJourneyResults();
  }

  protected clearSelection(role: SelectionRole): void {
    if (role === 'origin') {
      this.originStop.set(null);
      this.originPoint.set(null);
      this.originHint.set('');
      this.originPlaceQuery.set('');
    } else {
      this.destinationStop.set(null);
      this.destinationPlaceQuery.set('');
      this.destinationPoint.set(null);
      this.destinationHint.set('');
    }
    this.journeys.set([]);
    this.selectedJourneyIndex.set(null);
    this.searched.set(false);
  }

  protected onPlaceQueryChange(role: SelectionRole, value: string): void {
    this.sidebarCollapsed.set(false);
    this.activeSelection.set(role);
    if (role === 'origin') {
      this.originPlaceQuery.set(value);
      if (this.originStop()) this.originStop.set(null);
      this.originPoint.set(null);
      this.originHint.set('');
    } else {
      this.destinationPlaceQuery.set(value);
      if (this.destinationStop()) this.destinationStop.set(null);
      this.destinationPoint.set(null);
      this.destinationHint.set('');
    }
    this.clearJourneyResults();
  }

  protected searchPlaces(role = this.activeSelection()): void {
    this.activeSelection.set(role);
    const query = (role === 'origin' ? this.originPlaceQuery() : this.destinationPlaceQuery()).trim();
    if (query.length < 3) {
      this.placeResults.set([]);
      toast.warning('Type at least 3 characters to search places.');
      return;
    }

    this.isPlaceSearchLoading.set(true);
    this._placeSearchService
      .searchPlaces(query)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (results) => {
          this.placeResults.set(results);
          this.isPlaceSearchLoading.set(false);
        },
        error: () => {
          this.placeResults.set([]);
          this.isPlaceSearchLoading.set(false);
          toast.error('Place search failed.');
        },
      });
  }

  protected swapStops(): void {
    const oStop = this.originStop();
    const oPoint = this.originPoint();
    const oQuery = this.originPlaceQuery();
    const oHint = this.originHint();
    this.originStop.set(this.destinationStop());
    this.originPoint.set(this.destinationPoint());
    this.originPlaceQuery.set(this.destinationPlaceQuery());
    this.originHint.set(this.destinationHint());
    this.destinationStop.set(oStop);
    this.destinationPoint.set(oPoint);
    this.destinationPlaceQuery.set(oQuery);
    this.destinationHint.set(oHint);
    this.clearJourneyResults();
  }

  protected selectJourney(index: number): void {
    this.selectedJourneyIndex.set(index);
    this.showJourneyDetail.set(true);
    this.hydrateWalkPaths(index);
  }

  /** Fetch real foot-routed geometry for the selected journey's walk legs and redraw. */
  private hydrateWalkPaths(index: number): void {
    const journey = this.journeys()[index];
    if (!journey) return;
    for (const leg of journey.legs) {
      if (this.legType(leg) !== 'WALK' || this._walkLoaded.has(leg)) continue;
      // Backend usually fills real foot geometry already; only fetch if it's the straight fallback.
      if ((leg.path?.length ?? 0) >= 3) continue;
      const s = leg.start;
      const e = leg.end;
      if (!s || !e || !Number.isFinite(s.lat) || !Number.isFinite(e.lat)) continue;
      this._walkLoaded.add(leg);
      this._placeSearchService
        .getWalkPath(s.lat, s.lon, e.lat, e.lon)
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe((pts) => {
          if (pts.length >= 2) {
            leg.path = pts;
            this.journeys.set([...this.journeys()]); // trigger map re-render
          }
        });
    }
  }

  protected hideJourneyDetail(): void {
    this.showJourneyDetail.set(false);
  }

  protected selectPlace(place: PlaceSearchResult): void {
    const role = this.activeSelection();
    const lat = Number.parseFloat(place.lat);
    const lon = Number.parseFloat(place.lon);

    // OSM-fallback results already carry coordinates; Baato results don't — resolve them.
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      this.usePoint(role, lat, lon, this.placeTitle(place));
      return;
    }

    if (!place.place_id) {
      toast.error('Selected place has invalid coordinates.');
      return;
    }

    this.resolvingPlaceId.set(place.place_id);
    this._placeSearchService
      .resolvePlace(place.place_id)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (coords) => {
          this.resolvingPlaceId.set(null);
          if (!coords) {
            toast.error('Could not resolve that place.');
            return;
          }
          this.usePoint(role, coords[0], coords[1], this.placeTitle(place));
        },
        error: () => {
          toast.error('Could not resolve that place.');
          this.resolvingPlaceId.set(null);
        },
      });
  }

  protected selectMapPoint(role: SelectionRole, lat: number, lon: number): void {
    this.usePoint(role, lat, lon, 'Dropped pin');
  }

  protected useCurrentLocation(role: SelectionRole): void {
    this.activeSelection.set(role);
    if (!navigator.geolocation) {
      toast.error('Location access is not supported by this browser.');
      return;
    }

    this.resolvingCoordinates.set(role);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.resolvingCoordinates.set(null);
        this.usePoint(role, position.coords.latitude, position.coords.longitude, 'Current location');
      },
      () => {
        toast.error('Location access denied or unavailable.');
        this.resolvingCoordinates.set(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  /**
   * Use a raw coordinate for a leg without forcing a stop pick. The backend snaps to the
   * nearest stop; we still look one up (non-blocking) just to show it as a hint, and
   * reverse-geocode dropped pins for a friendlier label.
   */
  private usePoint(role: SelectionRole, lat: number, lon: number, label: string): void {
    this.sidebarCollapsed.set(false);
    const coords = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    if (role === 'origin') {
      this.originStop.set(null);
      this.originPoint.set({ lat, lon });
      this.originPlaceQuery.set(label);
      this.originHint.set(coords);
    } else {
      this.destinationStop.set(null);
      this.destinationPoint.set({ lat, lon });
      this.destinationPlaceQuery.set(label);
      this.destinationHint.set(coords);
    }
    this.clearJourneyResults();

    // Friendlier label for bare map pins.
    if (label === 'Dropped pin') {
      this._placeSearchService
        .reverseGeocode(lat, lon)
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe((name) => {
          if (!name) return;
          if (role === 'origin' && this.originPoint()) this.originPlaceQuery.set(name);
          if (role === 'destination' && this.destinationPoint()) this.destinationPlaceQuery.set(name);
        });
    }

    // Nearest-stop context (does not block planning).
    this._stopsService
      .getNearestStop(lat, lon)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (stop) => {
          const hint = `${coords} · nearest ${stop.name}`;
          if (role === 'origin' && this.originPoint()) this.originHint.set(hint);
          if (role === 'destination' && this.destinationPoint()) this.destinationHint.set(hint);
        },
        error: () => {},
      });

    // After setting the origin, move focus to the destination like a stop pick does.
    if (role === 'origin') this.activeSelection.set('destination');
  }

  protected placeTitle(place: PlaceSearchResult): string {
    const [title] = place.display_name.split(',');
    return title?.trim() || place.display_name;
  }

  protected placeSubtitle(place: PlaceSearchResult): string {
    const address = place.address;
    const parts = [
      address?.suburb,
      address?.city ?? address?.town ?? address?.village ?? address?.municipality,
      address?.state,
    ].filter(Boolean);
    return parts.length ? parts.join(', ') : place.display_name.split(',').slice(1, 4).join(',').trim();
  }

  protected planJourney(): void {
    const originStop = this.originStop();
    const originPoint = this.originPoint();
    const destStop = this.destinationStop();
    const destPoint = this.destinationPoint();

    if ((!originStop && !originPoint) || (!destStop && !destPoint)) {
      toast.error('Set both an origin and a destination.');
      return;
    }
    if (originStop && destStop && originStop.stopId === destStop.stopId) {
      toast.error('Origin and destination must differ.');
      return;
    }

    this.isLoading.set(true);
    this.searched.set(true);

    this._journeyPlannerService
      .planJourney({
        // Exact stop → send its id; free-form point → send coordinates (backend snaps +
        // adds access/egress walk legs).
        ...(originStop ? { originStopId: originStop.stopId } : { originLat: originPoint!.lat, originLon: originPoint!.lon }),
        ...(destStop ? { destinationStopId: destStop.stopId } : { destLat: destPoint!.lat, destLon: destPoint!.lon }),
        preference: this.preference(),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (response) => {
          this.journeys.set(response.journeys ?? []);
          this.selectedJourneyIndex.set(null);
          this.showJourneyDetail.set(false);
          this.sidebarCollapsed.set(!!response.journeys?.length);
          this.loadRoutePaths(response.journeys ?? []);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          const plannerError = this.plannerError(error);
          if (plannerError?.code === 'NO_PATH_FOUND') {
            toast.warning('No route found', {
              description: plannerError.message || 'No journey option is available for the selected stops.',
            });
          } else {
            toast.error('Failed to plan journey.');
          }
          this.journeys.set([]);
          this.selectedJourneyIndex.set(null);
          this.showJourneyDetail.set(false);
          this.sidebarCollapsed.set(false);
          this.routePaths.set({});
          this.isLoading.set(false);
        },
      });
  }

  protected journeyDuration(journey: Journey): number {
    return (
      journey.totalDurationMinutes ??
      journey.totalTravelTimeMinutes ??
      journey.totalEtaMinutes ??
      this.secondsToMinutes(journey.totalTimeSeconds) ??
      this.sumLegDurations(journey.legs)
    );
  }

  protected journeyFare(journey: Journey): number {
    return (
      journey.totalFareNpr ??
      journey.totalFare ??
      journey.fare ??
      journey.legs.reduce((total, leg) => total + this.legFare(leg), 0)
    );
  }

  protected transferCount(journey: Journey): number {
    if (journey.numTransfers != null) return journey.numTransfers;
    if (journey.transfers != null) return journey.transfers;
    if (journey.transferCount != null) return journey.transferCount;
    return journey.legs.filter((leg) => this.legType(leg) === 'TRANSFER').length;
  }

  protected rideCount(journey: Journey): number {
    return this.rideLegs(journey).length;
  }

  protected rideLegs(journey: Journey): JourneyLeg[] {
    return journey.legs.filter((leg) => this.legType(leg) === 'RIDE');
  }

  protected legType(leg: JourneyLeg): JourneyLegType {
    return leg.type ?? leg.legType ?? 'RIDE';
  }

  protected legTitle(leg: JourneyLeg): string {
    if (this.legType(leg) === 'WALK') return 'Walk';
    if (this.legType(leg) === 'TRANSFER') return 'Transfer';
    return leg.routeName ?? leg.routeCode ?? 'Ride';
  }

  protected legIcon(leg: JourneyLeg): string {
    if (this.legType(leg) === 'WALK') return 'lucideFootprints';
    if (this.legType(leg) === 'TRANSFER') return 'lucideArrowLeftRight';
    return 'lucideBus';
  }

  /** Operating company for a RIDE leg (e.g. "Sajha Yatayat"), or empty. */
  protected legOperator(leg: JourneyLeg): string {
    return this.legType(leg) === 'RIDE' ? (leg.operatorName ?? '') : '';
  }

  protected legFrom(leg: JourneyLeg): string {
    return leg.boardStopName ?? leg.boardStop ?? leg.fromStopName ?? leg.fromStop ?? 'Start';
  }

  protected legTo(leg: JourneyLeg): string {
    return leg.alightStopName ?? leg.alightStop ?? leg.toStopName ?? leg.toStop ?? 'End';
  }

  protected legDuration(leg: JourneyLeg): number {
    if (this.legType(leg) === 'TRANSFER') return this.waitMinutes(leg);
    return (
      leg.durationMinutes ??
      leg.etaMinutes ??
      this.secondsToMinutes(leg.etaSeconds) ??
      this.secondsToMinutes(leg.walkSeconds) ??
      0
    );
  }

  protected legFare(leg: JourneyLeg): number {
    return leg.fareNpr ?? leg.fare ?? 0;
  }

  protected waitMinutes(leg: JourneyLeg): number {
    return this.secondsToMinutes((leg.waitSeconds ?? 0) + (leg.walkSeconds ?? 0)) ?? 0;
  }

  protected routeSummary(journey: Journey): string {
    const origin = this.originStop()?.name ?? this.legFrom(journey.legs[0]);
    const destination = this.destinationStop()?.name ?? this.legTo(journey.legs[journey.legs.length - 1]);
    return `${origin} → ${destination}`;
  }

  private sumLegDurations(legs: JourneyLeg[]): number {
    return legs.reduce((total, leg) => total + this.legDuration(leg), 0);
  }

  private secondsToMinutes(value?: number | null): number | null {
    if (value == null) return null;
    return Math.max(0, Math.ceil(value / 60));
  }

  private clearJourneyResults(): void {
    this.journeys.set([]);
    this.selectedJourneyIndex.set(null);
    this.showJourneyDetail.set(false);
    this.sidebarCollapsed.set(false);
    this.routePaths.set({});
    this.searched.set(false);
  }

  private loadRoutePaths(journeys: Journey[]): void {
    const routeIds = [
      ...new Set(
        journeys.flatMap((journey) =>
          journey.legs.map((leg) => leg.routeId).filter((routeId): routeId is string => !!routeId)
        )
      ),
    ];

    if (!routeIds.length) {
      this.routePaths.set({});
      return;
    }

    forkJoin(
      routeIds.map((routeId) =>
        this._routesService.getRoute(routeId).pipe(
          map((route) => [routeId, route.path ?? null] as const),
          catchError(() => of([routeId, null] as const))
        )
      )
    )
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((entries) => {
        this.routePaths.set(Object.fromEntries(entries));
      });
  }

  private plannerError(error: unknown): { code?: string; message?: string } | null {
    const payload = error instanceof HttpErrorResponse ? error.error : error;
    if (!payload || typeof payload !== 'object') return null;

    const body = payload as { error?: unknown; message?: unknown };
    return {
      code: typeof body.error === 'string' ? body.error : undefined,
      message: typeof body.message === 'string' ? body.message : undefined,
    };
  }
}
