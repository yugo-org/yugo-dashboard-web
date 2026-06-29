import { AfterViewInit, Component, ElementRef, NgZone, OnChanges, OnDestroy, inject, input, viewChild } from '@angular/core';
import * as L from 'leaflet';

type GeoJsonLineString = {
  type: 'LineString';
  coordinates: [number, number][];
};

@Component({
  selector: 'adm-route-path-map',
  template: `<div #mapEl class="h-full w-full rounded-lg"></div>`,
  host: { class: 'block h-[440px] w-full' },
})
export class RoutePathMap implements AfterViewInit, OnChanges, OnDestroy {
  public readonly path = input<string | null>(null);

  private readonly _mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private readonly _zone = inject(NgZone);

  private _map: L.Map | null = null;
  private _markersLayer: L.LayerGroup | null = null;
  private _polyline: L.Polyline | null = null;

  ngAfterViewInit(): void {
    this._zone.runOutsideAngular(() => this._initMap());
  }

  ngOnChanges(): void {
    if (this._map) {
      this._zone.runOutsideAngular(() => this._renderPath());
    }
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
    this._renderPath();
  }

  private _renderPath(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    this._polyline?.remove();

    const path = this._parsePath(this.path());
    if (!path.length) {
      this._map.setView([27.7172, 85.324], 12);
      return;
    }

    const coords: L.LatLngExpression[] = path.map(([lon, lat]) => [lat, lon]);
    this._polyline = L.polyline(coords, { color: '#0f766e', weight: 5, opacity: 0.85 }).addTo(this._map);

    const start = coords[0];
    const end = coords[coords.length - 1];
    L.circleMarker(start, { radius: 7, color: '#14532d', fillColor: '#22c55e', fillOpacity: 1, weight: 2 })
      .bindPopup('Start')
      .addTo(this._markersLayer);
    L.circleMarker(end, { radius: 7, color: '#7f1d1d', fillColor: '#ef4444', fillOpacity: 1, weight: 2 })
      .bindPopup('End')
      .addTo(this._markersLayer);

    this._map.fitBounds(L.latLngBounds(coords), { padding: [32, 32] });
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
