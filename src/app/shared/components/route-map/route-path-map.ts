import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { RouteStop } from '@shared/models/route-stop';

type GeoJsonLineString = {
  type: 'LineString';
  coordinates: [number, number][];
};

@Component({
  selector: 'adm-route-path-map',
  template: `<div #mapEl class="h-full w-full rounded-lg"></div>`,
  host: { class: 'block h-[440px] w-full' },
})
export class RoutePathMap implements AfterViewInit, OnDestroy {
  public readonly path = input<string | null>(null);
  public readonly stops = input<RouteStop[]>([]);

  private readonly _mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private readonly _zone = inject(NgZone);

  private _map: L.Map | null = null;
  private _markersLayer: L.LayerGroup | null = null;
  private _stopPolyline: L.Polyline | null = null;
  private _pathPolyline: L.Polyline | null = null;

  constructor() {
    effect(() => {
      // Track signal inputs so the effect re-runs when they change
      this.path();
      this.stops();

      // Re-render map when data changes (only after map is initialized)
      if (this._map) {
        this._zone.runOutsideAngular(() => this._renderMap());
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
    this._renderMap();
  }

  private _renderMap(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    this._stopPolyline?.remove();
    this._pathPolyline?.remove();
    this._stopPolyline = null;
    this._pathPolyline = null;

    // 1. Draw GeoJSON road path (teal underlay)
    const pathCoords = this._parsePath(this.path());
    if (pathCoords.length) {
      const latlngs: L.LatLngExpression[] = pathCoords.map(([lon, lat]) => [lat, lon]);
      this._pathPolyline = L.polyline(latlngs, { color: '#0f766e', weight: 5, opacity: 0.55 }).addTo(this._map);
    }

    // 2. Draw stop markers (skip stops without coordinates)
    const stops = this.stops();
    const stopsWithCoords = stops.filter(
      (s): s is RouteStop & { lat: number; lon: number } =>
        s.lat != null && s.lon != null && Number.isFinite(s.lat) && Number.isFinite(s.lon),
    );

    if (!stopsWithCoords.length) {
      if (this._pathPolyline) {
        this._map.fitBounds(this._pathPolyline.getBounds(), { padding: [32, 32] });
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
        .addTo(this._markersLayer);
    }

    // 3. Connect stops with a dashed line
    this._stopPolyline = L.polyline(stopCoords, { color: '#5b21b6', weight: 3, opacity: 0.8, dashArray: '6 4' }).addTo(this._map);

    // Fit view to combined bounds
    const allBounds = L.latLngBounds(stopCoords);
    if (this._pathPolyline) {
      allBounds.extend(this._pathPolyline.getBounds());
    }
    this._map.fitBounds(allBounds, { padding: [40, 40] });
  }

  private _parsePath(raw: string | null): [number, number][] {
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as GeoJsonLineString;
      if (!parsed || parsed.type !== 'LineString' || !Array.isArray(parsed.coordinates)) {
        return [];
      }

      return parsed.coordinates
        .map((coordinate) => {
          const [lon, lat] = coordinate;
          return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] as [number, number] : null;
        })
        .filter((value): value is [number, number] => value !== null);
    } catch {
      return [];
    }
  }
}
