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
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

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
      lucideRoute,
      lucideSearch,
      lucideShare2,
      lucideX,
    }),
  ],
  template: `
    <div *transloco="let t; prefix: 'journeyPlanner.page'" class="@container/main flex flex-1 flex-col">
      <section class="grid grid-cols-1 gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside class="bg-background flex max-h-none flex-col rounded-lg border xl:max-h-[calc(100vh-120px)]">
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
            </div>

            @if (journeys().length) {
              <div class="min-h-0 flex-1 overflow-auto rounded-md border">
                <div class="bg-background sticky top-0 z-10 flex items-center justify-between border-b px-3 py-2">
                  <span class="text-xs font-semibold">{{ t('results.optionsTitle') }}</span>
                  <span class="text-muted-foreground text-xs">{{ journeys().length }}</span>
                </div>

                <div class="divide-y">
                  @for (journey of journeys(); track $index) {
                    <button
                      type="button"
                      class="hover:bg-muted/60 flex w-full flex-col gap-2 px-3 py-3 text-left transition"
                      [class.bg-primary/10]="selectedJourneyIndex() === $index"
                      (click)="selectJourney($index)"
                    >
                      <div class="flex items-center justify-between gap-3">
                        <span class="text-sm font-semibold">{{ t('results.option', { number: $index + 1 }) }}</span>
                        <span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                          NPR {{ journeyFare(journey).toFixed(2) }}
                        </span>
                      </div>
                      <div class="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                        <span>{{ journeyDuration(journey) }} {{ t('results.minutes') }}</span>
                        <span>·</span>
                        <span>{{ transferCount(journey) }} {{ t('results.transfers') }}</span>
                        <span>·</span>
                        <span>{{ journey.legs.length }} {{ t('results.legs') }}</span>
                      </div>
                      <div class="flex items-center gap-1.5 overflow-hidden text-xs">
                        @for (leg of journey.legs.slice(0, 3); track $index) {
                          <span class="bg-muted truncate rounded px-1.5 py-0.5">{{ legTitle(leg) }}</span>
                        }
                      </div>
                    </button>
                  }
                </div>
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
              <button type="button" hlmBtn class="h-9 px-4" [disabled]="!canSubmit() || isLoading()" (click)="planJourney()">
                @if (isLoading()) {
                  <hlm-spinner class="mr-2 size-4" />
                } @else {
                  <ng-icon name="lucideRoute" class="mr-2 size-4" />
                }
                {{ t('actions.find') }}
              </button>
            </div>
          </div>
        </aside>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="bg-background relative overflow-hidden rounded-lg border p-2">
            <div
              class="bg-background/95 absolute top-4 left-4 z-[500] max-w-[calc(100%-2rem)] rounded-md border px-3 py-2 shadow-sm backdrop-blur"
            >
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="font-semibold">{{ t('map.title') }}</span>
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
              [activeSelection]="activeSelection()"
              [originStopId]="originStop()?.stopId ?? null"
              [destinationStopId]="destinationStop()?.stopId ?? null"
              (stopSelected)="selectStop($event.stop, $event.role)"
              (mapPointSelected)="selectMapPoint($event.role, $event.lat, $event.lon)"
            />

            @if (selectedJourney(); as journey) {
              <aside
                class="bg-background/98 absolute top-4 right-4 z-[520] flex max-h-[calc(100%-2rem)] w-[min(460px,calc(100%-2rem))] flex-col overflow-hidden rounded-md border shadow-lg backdrop-blur"
              >
                <div class="border-b p-4">
                  <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground mb-3 flex items-center gap-2 text-sm font-semibold"
                    (click)="hideJourneyDetail()"
                  >
                    <ng-icon name="lucideArrowRight" class="size-4 rotate-180" />
                    {{ t('results.backToResults') }}
                  </button>

                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <div class="flex items-end gap-1">
                        <span class="text-3xl font-semibold tracking-tight">{{ journeyDuration(journey) }}</span>
                        <span class="text-muted-foreground pb-1 text-sm font-medium">{{ t('results.minutes') }}</span>
                      </div>
                      <p class="text-muted-foreground mt-1 text-sm">
                        {{ transferCount(journey) }} {{ t('results.transfers') }} · {{ journey.legs.length }}
                        {{ t('results.legs') }}
                      </p>
                    </div>
                    <div class="text-right">
                      <p class="text-2xl font-semibold">NPR {{ journeyFare(journey).toFixed(2) }}</p>
                      <p class="text-muted-foreground text-[11px] font-bold tracking-[0.08em] uppercase">
                        {{ t('results.totalFare') }}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="min-h-0 overflow-auto p-4">
                  <div class="relative flex flex-col gap-4">
                    <div class="bg-border absolute top-4 bottom-4 left-[15px] w-px"></div>
                    @for (leg of journey.legs; track $index) {
                      <div class="relative grid grid-cols-[32px_minmax(0,1fr)_auto] gap-3">
                        <div class="bg-background z-10 flex size-8 items-center justify-center rounded-full border">
                          <ng-icon [name]="legIcon(leg)" class="text-primary size-4" />
                        </div>
                        <div class="min-w-0 pb-1">
                          <div class="flex flex-wrap items-center gap-2">
                            <span hlmBadge variant="outline">{{ legType(leg) }}</span>
                            <span class="font-semibold">{{ legTitle(leg) }}</span>
                          </div>
                          <p class="mt-1 text-sm">
                            <span class="text-muted-foreground">{{ legFrom(leg) }}</span>
                            <ng-icon name="lucideArrowRight" class="text-muted-foreground mx-1 inline-block size-3.5" />
                            <span class="text-muted-foreground">{{ legTo(leg) }}</span>
                          </p>
                          <div class="bg-muted/30 text-muted-foreground mt-2 rounded border px-3 py-2 text-xs">
                            {{ legDuration(leg) }} {{ t('results.minutes') }} · NPR {{ legFare(leg).toFixed(2) }}
                            @if (leg.etaSource) {
                              · {{ leg.etaSource }}
                            }
                          </div>
                        </div>
                        <span class="pt-1 text-sm font-medium">{{ legDuration(leg) }}m</span>
                      </div>
                    }
                  </div>
                </div>

                <div class="border-t p-4">
                  <button type="button" hlmBtn class="w-full">
                    <ng-icon name="lucideShare2" />
                    {{ t('results.share') }}
                  </button>
                </div>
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
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly PREFERENCES = PREFERENCES;

  protected readonly activeSelection = signal<SelectionRole>('origin');
  protected readonly originStop = signal<Stop | null>(null);
  protected readonly destinationStop = signal<Stop | null>(null);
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

  protected readonly mapStops = computed(() => {
    const stopsById = new Map<string, Stop>();
    const origin = this.originStop();
    const destination = this.destinationStop();
    if (origin) stopsById.set(origin.stopId, origin);
    if (destination) stopsById.set(destination.stopId, destination);
    return [...stopsById.values()];
  });
  protected readonly canSubmit = computed(
    () => !!this.originStop() && !!this.destinationStop() && this.originStop()?.stopId !== this.destinationStop()?.stopId
  );
  protected readonly selectedJourney = computed(() => {
    const index = this.selectedJourneyIndex();
    return index == null ? null : (this.journeys()[index] ?? null);
  });
  protected readonly activePlaceQuery = computed(() =>
    this.activeSelection() === 'origin' ? this.originPlaceQuery() : this.destinationPlaceQuery()
  );

  protected selectStop(stop: Stop, role = this.activeSelection()): void {
    if (role === 'origin') {
      if (stop.stopId === this.destinationStop()?.stopId) {
        toast.error('Origin and destination must differ.');
        return;
      }
      this.originStop.set(stop);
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
    this.clearJourneyResults();
  }

  protected clearSelection(role: SelectionRole): void {
    if (role === 'origin') {
      this.originStop.set(null);
      this.originPlaceQuery.set('');
    } else {
      this.destinationStop.set(null);
      this.destinationPlaceQuery.set('');
    }
    this.journeys.set([]);
    this.selectedJourneyIndex.set(null);
    this.searched.set(false);
  }

  protected onPlaceQueryChange(role: SelectionRole, value: string): void {
    this.activeSelection.set(role);
    if (role === 'origin') {
      this.originPlaceQuery.set(value);
      if (this.originStop()) this.originStop.set(null);
    } else {
      this.destinationPlaceQuery.set(value);
      if (this.destinationStop()) this.destinationStop.set(null);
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
    const origin = this.originStop();
    const originQuery = this.originPlaceQuery();
    this.originStop.set(this.destinationStop());
    this.originPlaceQuery.set(this.destinationPlaceQuery());
    this.destinationStop.set(origin);
    this.destinationPlaceQuery.set(originQuery);
    this.clearJourneyResults();
  }

  protected selectJourney(index: number): void {
    this.selectedJourneyIndex.set(index);
  }

  protected hideJourneyDetail(): void {
    this.selectedJourneyIndex.set(null);
  }

  protected selectPlace(place: PlaceSearchResult): void {
    const role = this.activeSelection();
    const lat = Number.parseFloat(place.lat);
    const lon = Number.parseFloat(place.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      toast.error('Selected place has invalid coordinates.');
      return;
    }

    this.resolvingPlaceId.set(place.place_id);
    this.resolveNearestStop(role, lat, lon, this.placeTitle(place), () => this.resolvingPlaceId.set(null));
  }

  protected selectMapPoint(role: SelectionRole, lat: number, lon: number): void {
    this.activeSelection.set(role);
    this.resolveNearestStop(role, lat, lon, 'Map selection');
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
        this.resolveNearestStop(role, position.coords.latitude, position.coords.longitude, 'Current location', () =>
          this.resolvingCoordinates.set(null)
        );
      },
      () => {
        toast.error('Location access denied or unavailable.');
        this.resolvingCoordinates.set(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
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
    const origin = this.originStop();
    const destination = this.destinationStop();

    if (!origin || !destination) {
      toast.error('Select both origin and destination stops.');
      return;
    }
    if (origin.stopId === destination.stopId) {
      toast.error('Origin and destination must differ.');
      return;
    }

    this.isLoading.set(true);
    this.searched.set(true);

    this._journeyPlannerService
      .planJourney({
        originStopId: origin.stopId,
        destinationStopId: destination.stopId,
        preference: this.preference(),
      })
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (response) => {
          this.journeys.set(response.journeys ?? []);
          this.selectedJourneyIndex.set(response.journeys?.length ? 0 : null);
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
          this.isLoading.set(false);
        },
      });
  }

  protected journeyDuration(journey: Journey): number {
    return (
      journey.totalDurationMinutes ??
      journey.totalTravelTimeMinutes ??
      journey.totalEtaMinutes ??
      this.sumLegDurations(journey.legs)
    );
  }

  protected journeyFare(journey: Journey): number {
    return journey.totalFare ?? journey.fare ?? journey.legs.reduce((total, leg) => total + this.legFare(leg), 0);
  }

  protected transferCount(journey: Journey): number {
    if (journey.transfers != null) return journey.transfers;
    if (journey.transferCount != null) return journey.transferCount;
    return Math.max(journey.legs.filter((leg) => this.legType(leg) === 'RIDE').length - 1, 0);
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

  protected legFrom(leg: JourneyLeg): string {
    return leg.boardStop ?? leg.fromStopName ?? leg.fromStop ?? 'Start';
  }

  protected legTo(leg: JourneyLeg): string {
    return leg.alightStop ?? leg.toStopName ?? leg.toStop ?? 'End';
  }

  protected legDuration(leg: JourneyLeg): number {
    return leg.durationMinutes ?? leg.etaMinutes ?? 0;
  }

  protected legFare(leg: JourneyLeg): number {
    return leg.fare ?? 0;
  }

  private sumLegDurations(legs: JourneyLeg[]): number {
    return legs.reduce((total, leg) => total + this.legDuration(leg), 0);
  }

  private clearJourneyResults(): void {
    this.journeys.set([]);
    this.selectedJourneyIndex.set(null);
    this.searched.set(false);
  }

  private resolveNearestStop(
    role: SelectionRole,
    lat: number,
    lon: number,
    sourceLabel: string,
    finalize?: () => void
  ): void {
    this.resolvingCoordinates.set(role);
    this._stopsService
      .getNearestStop(lat, lon)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (stop) => {
          this.selectStop(stop, role);
          if (role === 'origin') {
            this.originPlaceQuery.set(sourceLabel);
          } else {
            this.destinationPlaceQuery.set(sourceLabel);
          }
          toast.info('Nearest stop selected', {
            description: `${sourceLabel} → ${stop.name}`,
          });
          this.resolvingCoordinates.set(null);
          finalize?.();
        },
        error: () => {
          toast.error('Could not find nearest Yugo stop.');
          this.resolvingCoordinates.set(null);
          finalize?.();
        },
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
