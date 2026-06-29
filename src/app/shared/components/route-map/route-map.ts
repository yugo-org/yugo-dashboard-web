import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { RouteStop } from '@shared/models/route-stop';

const MAP_TAG_ICON = '/icons/map-tag.svg';
const MAP_TAG_FILTERS = {
  default: 'brightness(0) saturate(100%) invert(19%) sepia(98%) saturate(5533%) hue-rotate(355deg) brightness(93%) contrast(119%)',
  start: 'brightness(0) saturate(100%) invert(46%) sepia(91%) saturate(638%) hue-rotate(93deg) brightness(95%) contrast(92%)',
  end: 'brightness(0) saturate(100%) invert(16%) sepia(82%) saturate(3562%) hue-rotate(260deg) brightness(94%) contrast(92%)',
  single: 'brightness(0) saturate(100%) invert(16%) sepia(82%) saturate(3562%) hue-rotate(260deg) brightness(94%) contrast(92%)',
} as const;

@Component({
  selector: 'adm-route-map',
  template: `<div #mapEl class="h-full w-full rounded-lg"></div>`,
  host: { class: 'block h-[400px] w-full' },
})
export class RouteMap implements AfterViewInit, OnDestroy {
  public readonly stops = input<RouteStop[]>([]);
  public readonly path = input<string | null>(null);

  private readonly _mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private readonly _zone = inject(NgZone);

  private _map: L.Map | null = null;
  private _markersLayer: L.LayerGroup | null = null;
  private _stopPolyline: L.Polyline | null = null;
  private _pathLayer: L.Polyline | null = null;
  private _lastBounds: L.LatLngBounds | null = null;

  constructor() {
    effect(() => {
      // Track signal inputs so the effect re-runs when they change
      this.path();
      this.stops();

      // Re-render map when data changes (only after map is initialized)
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

  private _initMap(): void {
    const el = this._mapEl().nativeElement;
    this._map = L.map(el, { zoomControl: true });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(this._map);

    this._markersLayer = L.layerGroup().addTo(this._map);
    this._render();
    this._scheduleViewportRefresh();
  }

  private _render(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    this._stopPolyline?.remove();
    this._pathLayer?.remove();
    this._stopPolyline = null;
    this._pathLayer = null;

    // Draw GeoJSON road path using the primary Yugo purple
    const pathCoords = this._parsePath(this.path());
    if (pathCoords.length) {
      const latlngs: L.LatLngExpression[] = pathCoords.map(([lon, lat]) => [lat, lon]);
      this._pathLayer = L.polyline(latlngs, { color: '#5b21b6', weight: 5, opacity: 0.5 }).addTo(this._map!);
    }

    const stops = this.stops();
    const stopsWithCoords = stops.filter(
      (s): s is RouteStop & { lat: number; lon: number } =>
        s.lat != null && s.lon != null && Number.isFinite(s.lat) && Number.isFinite(s.lon),
    );

    if (!stopsWithCoords.length) {
      if (this._pathLayer) {
        this._lastBounds = this._pathLayer.getBounds();
      } else {
        this._lastBounds = null;
      }
      this._applyViewport();
      this._scheduleViewportRefresh();
      return;
    }

    const sorted = [...stopsWithCoords].sort((a, b) => a.sequence - b.sequence);
    const stopCoords: L.LatLngExpression[] = sorted.map((s) => [s.lat, s.lon]);

    for (const [index, stop] of sorted.entries()) {
      const markerType =
        sorted.length === 1 ? 'single' : index === 0 ? 'start' : index === sorted.length - 1 ? 'end' : 'default';
      const icon = this._buildStopIcon(stop.sequence, markerType);

      L.marker([stop.lat, stop.lon], { icon })
        .bindPopup(`<strong>${stop.stopName}</strong><br>Stop ${stop.sequence} &mdash; ${stop.distanceFromStart} km`)
        .addTo(this._markersLayer!);
    }

    const allBounds = L.latLngBounds(stopCoords);
    if (this._pathLayer) {
      allBounds.extend(this._pathLayer.getBounds());
    }
    this._lastBounds = allBounds;
    this._applyViewport();
    this._scheduleViewportRefresh();
  }

  private _parsePath(raw: string | null): [number, number][] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as { type?: string; coordinates?: [number, number][] };
      if (parsed.type !== 'LineString' || !Array.isArray(parsed.coordinates)) return [];
      return parsed.coordinates.filter((c) => Array.isArray(c) && c.length >= 2) as [number, number][];
    } catch {
      return [];
    }
  }

  private _buildStopIcon(sequence: number, markerType: 'default' | 'start' | 'end' | 'single'): L.DivIcon {
    const label =
      markerType === 'start' ? 'Start' : markerType === 'end' ? 'End' : markerType === 'single' ? 'Start / End' : null;
    const filter = MAP_TAG_FILTERS[markerType];

    return L.divIcon({
      html: `
        <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:6px">
          ${
            label
              ? `<div style="border:1px solid rgba(91,33,182,.18);background:#fff;color:#111827;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;line-height:1;box-shadow:0 2px 8px rgba(15,23,42,.12)">${label}</div>`
              : ''
          }
          <div style="position:relative;width:36px;height:46px;display:flex;align-items:flex-start;justify-content:center">
            <img src="${MAP_TAG_ICON}" alt="" style="width:36px;height:46px;display:block;filter:${filter} drop-shadow(0 4px 6px rgba(15,23,42,.28));" />
            <div style="position:absolute;top:8px;left:50%;transform:translateX(-50%);min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#fff;color:#111827;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;line-height:1;box-shadow:0 1px 4px rgba(15,23,42,.2)">${sequence}</div>
          </div>
        </div>
      `,
      className: '',
      iconSize: [74, label ? 66 : 46],
      iconAnchor: [18, 46],
      popupAnchor: [0, -40],
    });
  }

  private _applyViewport(): void {
    if (!this._map) return;

    if (this._lastBounds?.isValid()) {
      this._map.fitBounds(this._lastBounds, { padding: [40, 40] });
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
