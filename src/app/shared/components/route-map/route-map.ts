import { AfterViewInit, Component, ElementRef, NgZone, OnChanges, OnDestroy, inject, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { RouteStop } from '@shared/models/route-stop';

@Component({
  selector: 'adm-route-map',
  template: `<div #mapEl class="h-full w-full rounded-lg"></div>`,
  host: { class: 'block h-[400px] w-full' },
})
export class RouteMap implements AfterViewInit, OnChanges, OnDestroy {
  public readonly stops = input<RouteStop[]>([]);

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
      this._zone.runOutsideAngular(() => this._renderStops());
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
    this._renderStops();
  }

  private _renderStops(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    this._polyline?.remove();

    const stops = this.stops();
    if (!stops.length) {
      this._map.setView([27.7172, 85.324], 12);
      return;
    }

    const sorted = [...stops].sort((a, b) => a.sequence - b.sequence);
    const coords: L.LatLngExpression[] = sorted.map((s) => [s.lat, s.lon]);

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

    this._polyline = L.polyline(coords, { color: '#5b21b6', weight: 4, opacity: 0.8 }).addTo(this._map);
    this._map.fitBounds(L.latLngBounds(coords), { padding: [40, 40] });
  }
}
