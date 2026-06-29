import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { RouteStop } from '@shared/models/route-stop';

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
  }

  private _render(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    this._stopPolyline?.remove();
    this._pathLayer?.remove();
    this._stopPolyline = null;
    this._pathLayer = null;

    // Draw GeoJSON road path (teal underlay)
    const pathCoords = this._parsePath(this.path());
    if (pathCoords.length) {
      const latlngs: L.LatLngExpression[] = pathCoords.map(([lon, lat]) => [lat, lon]);
      this._pathLayer = L.polyline(latlngs, { color: '#0f766e', weight: 5, opacity: 0.55 }).addTo(this._map!);
    }

    const stops = this.stops();
    const stopsWithCoords = stops.filter(
      (s): s is RouteStop & { lat: number; lon: number } =>
        s.lat != null && s.lon != null && Number.isFinite(s.lat) && Number.isFinite(s.lon),
    );

    if (!stopsWithCoords.length) {
      if (this._pathLayer) {
        this._map.fitBounds(this._pathLayer.getBounds(), { padding: [32, 32] });
      } else {
        this._map.setView([27.7172, 85.324], 12);
      }
      return;
    }

    const sorted = [...stopsWithCoords].sort((a, b) => a.sequence - b.sequence);
    const stopCoords: L.LatLngExpression[] = sorted.map((s) => [s.lat, s.lon]);

    for (const stop of sorted) {
      const icon = L.divIcon({
        html: `<div style="background:#5b21b6;color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)">${stop.sequence}</div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      L.marker([stop.lat, stop.lon], { icon })
        .bindPopup(`<strong>${stop.stopName}</strong><br>Stop ${stop.sequence} &mdash; ${stop.distanceFromStart} km`)
        .addTo(this._markersLayer!);
    }

    this._stopPolyline = L.polyline(stopCoords, { color: '#5b21b6', weight: 3, opacity: 0.8, dashArray: '6 4' }).addTo(this._map!);
    this._map.fitBounds(L.latLngBounds(stopCoords), { padding: [40, 40] });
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
}
