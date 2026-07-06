import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';

import { Journey, JourneyLeg, JourneyLegType } from '@shared/models/journey';
import { Stop } from '@shared/models/route-stop';

type SelectionRole = 'origin' | 'destination';

const MAP_TAG_ICON = '/icons/map-tag.svg';
const MAP_TAG_FILTERS = {
  default:
    'brightness(0) saturate(100%) invert(30%) sepia(8%) saturate(523%) hue-rotate(184deg) brightness(93%) contrast(90%)',
  origin:
    'brightness(0) saturate(100%) invert(46%) sepia(91%) saturate(638%) hue-rotate(93deg) brightness(95%) contrast(92%)',
  destination:
    'brightness(0) saturate(100%) invert(16%) sepia(82%) saturate(3562%) hue-rotate(260deg) brightness(94%) contrast(92%)',
} as const;

const ROUTE_COLORS = ['#111827', '#2563eb', '#059669', '#d97706', '#dc2626'];

@Component({
  selector: 'yugo-stop-selection-map',
  template: `
    <div class="relative h-full w-full">
      <button
        type="button"
        class="bg-background/95 absolute top-2 right-2 z-[500] rounded border px-2.5 py-1.5 text-xs font-medium shadow-sm backdrop-blur"
        (click)="resetView()"
      >
        Reset view
      </button>
      <div #mapEl class="h-full w-full rounded-lg"></div>
    </div>
  `,
  host: { class: 'block h-[420px] min-h-[420px] w-full xl:h-[calc(100vh-120px)]' },
})
export class StopSelectionMap implements AfterViewInit, OnDestroy {
  public readonly stops = input<Stop[]>([]);
  public readonly activeSelection = input<SelectionRole>('origin');
  public readonly originStopId = input<string | null>(null);
  public readonly destinationStopId = input<string | null>(null);
  // Free-form points (map pin / place / current location) that aren't an exact stop.
  public readonly originPoint = input<{ lat: number; lon: number } | null>(null);
  public readonly destinationPoint = input<{ lat: number; lon: number } | null>(null);
  public readonly journey = input<Journey | null>(null);
  public readonly routePaths = input<Record<string, string | null>>({});
  public readonly stopSelected = output<{ role: SelectionRole; stop: Stop }>();
  public readonly mapPointSelected = output<{ role: SelectionRole; lat: number; lon: number }>();

  private readonly _mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private readonly _zone = inject(NgZone);

  private _map: L.Map | null = null;
  private _markersLayer: L.LayerGroup | null = null;
  private _routeLayer: L.LayerGroup | null = null;
  private _lastBounds: L.LatLngBounds | null = null;

  constructor() {
    effect(() => {
      this.stops();
      this.activeSelection();
      this.originStopId();
      this.destinationStopId();
      this.originPoint();
      this.destinationPoint();
      this.journey();
      this.routePaths();

      if (this._map) {
        this._zone.runOutsideAngular(() => this._render());
      }
    });
  }

  ngAfterViewInit(): void {
    this._zone.runOutsideAngular(() => this._initMap());
  }

  ngOnDestroy(): void {
    this._map?.remove();
    this._map = null;
  }

  protected resetView(): void {
    if (!this._map) return;
    this._map.invalidateSize();
    this._applyViewport();
  }

  private _initMap(): void {
    this._map = L.map(this._mapEl().nativeElement, { zoomControl: true });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(this._map);

    this._map.on('click', (event: L.LeafletMouseEvent) => {
      const activeSelection = this.activeSelection();
      this._zone.run(() =>
        this.mapPointSelected.emit({
          role: activeSelection,
          lat: event.latlng.lat,
          lon: event.latlng.lng,
        })
      );
    });

    this._markersLayer = L.layerGroup().addTo(this._map);
    this._routeLayer = L.layerGroup().addTo(this._map);
    this._render();
    this._scheduleViewportRefresh();
  }

  private _render(): void {
    if (!this._map || !this._markersLayer || !this._routeLayer) return;

    this._markersLayer.clearLayers();
    this._routeLayer.clearLayers();
    const stops = this.stops().filter((stop) => Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude));
    const routeBounds = this._renderJourney();

    // Free-form origin/destination pins (not exact stops).
    const pinPoints: L.LatLngExpression[] = [];
    const origin = this.originPoint();
    const destination = this.destinationPoint();
    if (origin) pinPoints.push(this._addPointMarker(origin, 'origin'));
    if (destination) pinPoints.push(this._addPointMarker(destination, 'destination'));

    const stopPoints = stops.map((stop) => [stop.latitude, stop.longitude] as L.LatLngExpression);
    const framePoints = [...stopPoints, ...pinPoints];
    const bounds = routeBounds ?? (framePoints.length ? L.latLngBounds(framePoints) : null);

    if (!bounds?.isValid()) {
      this._lastBounds = null;
      this._applyViewport();
      return;
    }

    for (const stop of stops) {
      const role = this._roleForStop(stop);
      const marker = L.marker([stop.latitude, stop.longitude], { icon: this._buildStopIcon(stop, role) })
        .bindPopup(this._popupHtml(stop, role))
        .addTo(this._markersLayer);

      marker.on('click', () => {
        const activeSelection = this.activeSelection();
        this._zone.run(() => this.stopSelected.emit({ role: activeSelection, stop }));
      });
    }

    this._lastBounds = bounds;
    this._applyViewport();
    this._scheduleViewportRefresh();
  }

  private _renderJourney(): L.LatLngBounds | null {
    if (!this._routeLayer) return null;

    const journey = this.journey();
    const legPaths = journey?.legs
      .map((leg, index) => ({ leg, index, points: this._legPath(leg) }))
      .filter((entry) => entry.points.length >= 2);

    if (!legPaths?.length) return null;

    const allPoints = legPaths.flatMap((entry) => entry.points);
    const bounds = L.latLngBounds(allPoints);

    for (const { leg, index, points } of legPaths) {
      const type = this._legType(leg);
      const color =
        type === 'WALK' ? '#64748b' : type === 'TRANSFER' ? '#f59e0b' : ROUTE_COLORS[index % ROUTE_COLORS.length];
      const dashArray = type === 'WALK' || type === 'TRANSFER' ? '6 8' : undefined;

      L.polyline(points, {
        color,
        dashArray,
        opacity: 0.92,
        weight: type === 'RIDE' ? 6 : 4,
        lineCap: 'round',
        lineJoin: 'round',
      })
        .bindTooltip(this._routeTooltip(leg), { sticky: true })
        .addTo(this._routeLayer);

      // Walking indicator at the midpoint of a WALK leg.
      if (type === 'WALK') {
        const mid = points[Math.floor(points.length / 2)] as [number, number];
        L.marker(mid, {
          interactive: false,
          icon: L.divIcon({
            className: '',
            html: `<div style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;box-shadow:0 1px 3px rgba(15,23,42,.2)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4" r="1.6"/><path d="M9 20l1.8-5.4L8 12l1-5 3 1.5 2 2"/><path d="M10.8 14.6L13 20"/></svg>
            </div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          }),
        }).addTo(this._routeLayer);
      }

      const start = points[0];
      const end = points[points.length - 1];
      L.circleMarker(start, {
        radius: 5,
        color,
        fillColor: '#ffffff',
        fillOpacity: 1,
        weight: 3,
      }).addTo(this._routeLayer);
      L.circleMarker(end, {
        radius: 5,
        color,
        fillColor: color,
        fillOpacity: 1,
        weight: 2,
      }).addTo(this._routeLayer);
    }

    return bounds;
  }

  private _legPath(leg: JourneyLeg): L.LatLngExpression[] {
    const routePath = leg.routeId ? this._parseRoutePath(this.routePaths()[leg.routeId] ?? null) : [];
    if (routePath.length >= 2) {
      return this._clipRoutePath(routePath, leg);
    }

    if (leg.path?.length) {
      return leg.path
        .filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon))
        .map(([lat, lon]) => [lat, lon] as L.LatLngExpression);
    }

    const points: L.LatLngExpression[] = [];
    if (this._isCoordinate(leg.start?.lat, leg.start?.lon)) {
      points.push([leg.start!.lat, leg.start!.lon]);
    }
    if (this._isCoordinate(leg.end?.lat, leg.end?.lon)) {
      points.push([leg.end!.lat, leg.end!.lon]);
    }
    return points;
  }

  private _parseRoutePath(raw: string | null): L.LatLngExpression[] {
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as { type?: string; coordinates?: [number, number][] };
      if (parsed.type !== 'LineString' || !Array.isArray(parsed.coordinates)) return [];

      return parsed.coordinates
        .filter(([lon, lat]) => Number.isFinite(lat) && Number.isFinite(lon))
        .map(([lon, lat]) => [lat, lon] as L.LatLngExpression);
    } catch {
      return [];
    }
  }

  private _clipRoutePath(routePath: L.LatLngExpression[], leg: JourneyLeg): L.LatLngExpression[] {
    const start = this._legEndpoint(leg, 'start');
    const end = this._legEndpoint(leg, 'end');
    if (!start || !end) return routePath;

    const startIndex = this._nearestPathIndex(routePath, start);
    const endIndex = this._nearestPathIndex(routePath, end);
    if (startIndex == null || endIndex == null || startIndex === endIndex) return routePath;

    const [from, to] = startIndex < endIndex ? [startIndex, endIndex] : [endIndex, startIndex];
    const clipped = routePath.slice(from, to + 1);
    return startIndex < endIndex ? clipped : clipped.reverse();
  }

  private _legEndpoint(leg: JourneyLeg, side: 'start' | 'end'): [number, number] | null {
    const point = side === 'start' ? leg.start : leg.end;
    if (this._isCoordinate(point?.lat, point?.lon)) return [point.lat, point.lon];

    const fallback = side === 'start' ? leg.path?.[0] : leg.path?.[leg.path.length - 1];
    if (fallback && Number.isFinite(fallback[0]) && Number.isFinite(fallback[1])) return fallback;

    return null;
  }

  private _nearestPathIndex(path: L.LatLngExpression[], target: [number, number]): number | null {
    let nearestIndex: number | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    path.forEach((point, index) => {
      const [lat, lon] = point as [number, number];
      const distance = (lat - target[0]) ** 2 + (lon - target[1]) ** 2;
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  private _routeTooltip(leg: JourneyLeg): string {
    const title = leg.routeName ?? leg.routeCode ?? this._legType(leg);
    const from = leg.boardStopName ?? leg.start?.name ?? 'Start';
    const to = leg.alightStopName ?? leg.end?.name ?? 'End';
    return `${this._escapeHtml(title)}: ${this._escapeHtml(from)} → ${this._escapeHtml(to)}`;
  }

  private _legType(leg: JourneyLeg): JourneyLegType {
    return leg.type ?? leg.legType ?? 'RIDE';
  }

  private _isCoordinate(lat: unknown, lon: unknown): lat is number {
    return typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon);
  }

  private _roleForStop(stop: Stop): SelectionRole | 'default' {
    if (stop.stopId === this.originStopId()) return 'origin';
    if (stop.stopId === this.destinationStopId()) return 'destination';
    return 'default';
  }

  private _popupHtml(stop: Stop, role: SelectionRole | 'default'): string {
    const selectedLabel = role === 'origin' ? 'Origin' : role === 'destination' ? 'Destination' : 'Available stop';
    return `
      <strong>${this._escapeHtml(stop.name)}</strong><br>
      ${this._escapeHtml(stop.code)} &middot; ${selectedLabel}<br>
      <span>${stop.latitude.toFixed(5)}, ${stop.longitude.toFixed(5)}</span>
    `;
  }

  /** Render a pin for a free-form point (map click / place / current location) and return its coords. */
  private _addPointMarker(pt: { lat: number; lon: number }, role: SelectionRole): L.LatLngExpression {
    const label = role === 'origin' ? 'Origin' : 'Destination';
    const icon = L.divIcon({
      html: `
        <div style="position:relative;width:30px;height:38px">
          <div style="position:absolute;bottom:42px;left:50%;transform:translateX(-50%);border:1px solid rgba(15,23,42,.12);background:#fff;color:#111827;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;line-height:1;box-shadow:0 2px 8px rgba(15,23,42,.12);white-space:nowrap">${label}</div>
          <img src="${MAP_TAG_ICON}" alt="" style="width:30px;height:38px;display:block;filter:${MAP_TAG_FILTERS[role]} drop-shadow(0 3px 5px rgba(15,23,42,.22));" />
        </div>`,
      className: '',
      iconSize: [30, 38],
      iconAnchor: [15, 38],
      popupAnchor: [0, -34],
    });
    L.marker([pt.lat, pt.lon], { icon })
      .bindPopup(`<strong>${label}</strong><br><span>${pt.lat.toFixed(5)}, ${pt.lon.toFixed(5)}</span>`)
      .addTo(this._markersLayer!);
    return [pt.lat, pt.lon];
  }

  private _buildStopIcon(stop: Stop, role: SelectionRole | 'default'): L.DivIcon {
    const label = role === 'origin' ? 'Origin' : role === 'destination' ? 'Destination' : null;
    const filter = MAP_TAG_FILTERS[role];

    return L.divIcon({
      html: `
        <div style="position:relative;width:30px;height:38px">
          ${
            label
              ? `<div style="position:absolute;bottom:42px;left:50%;transform:translateX(-50%);border:1px solid rgba(15,23,42,.12);background:#fff;color:#111827;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;line-height:1;box-shadow:0 2px 8px rgba(15,23,42,.12);max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${this._escapeHtml(label)}</div>`
              : ''
          }
          <img src="${MAP_TAG_ICON}" alt="" style="width:30px;height:38px;display:block;filter:${filter} drop-shadow(0 3px 5px rgba(15,23,42,.22));" />
        </div>
      `,
      className: '',
      iconSize: [30, 38],
      iconAnchor: [15, 38],
      popupAnchor: [0, -34],
    });
  }

  private _escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  private _applyViewport(): void {
    if (!this._map) return;

    if (this._lastBounds?.isValid()) {
      this._map.fitBounds(this._lastBounds, { padding: [36, 36] });
      return;
    }

    this._map.setView([27.7172, 85.324], 12);
  }

  private _scheduleViewportRefresh(): void {
    if (!this._map) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!this._map) return;
        this._map.invalidateSize();
        this._applyViewport();
      });
    });
  }
}
