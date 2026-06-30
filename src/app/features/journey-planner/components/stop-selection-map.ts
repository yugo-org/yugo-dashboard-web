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
  public readonly stopSelected = output<{ role: SelectionRole; stop: Stop }>();
  public readonly mapPointSelected = output<{ role: SelectionRole; lat: number; lon: number }>();

  private readonly _mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private readonly _zone = inject(NgZone);

  private _map: L.Map | null = null;
  private _markersLayer: L.LayerGroup | null = null;
  private _lastBounds: L.LatLngBounds | null = null;

  constructor() {
    effect(() => {
      this.stops();
      this.activeSelection();
      this.originStopId();
      this.destinationStopId();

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
    this._render();
    this._scheduleViewportRefresh();
  }

  private _render(): void {
    if (!this._map || !this._markersLayer) return;

    this._markersLayer.clearLayers();
    const stops = this.stops().filter((stop) => Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude));

    if (!stops.length) {
      this._lastBounds = null;
      this._applyViewport();
      return;
    }

    const bounds = L.latLngBounds(stops.map((stop) => [stop.latitude, stop.longitude] as L.LatLngExpression));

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

  private _buildStopIcon(stop: Stop, role: SelectionRole | 'default'): L.DivIcon {
    const label = role === 'origin' ? 'Origin' : role === 'destination' ? 'Destination' : null;
    const filter = MAP_TAG_FILTERS[role];

    return L.divIcon({
      html: `
        <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:4px">
          ${
            label
              ? `<div style="border:1px solid rgba(15,23,42,.12);background:#fff;color:#111827;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;line-height:1;box-shadow:0 2px 8px rgba(15,23,42,.12);max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${this._escapeHtml(label)}</div>`
              : ''
          }
          <div style="position:relative;width:30px;height:38px;display:flex;align-items:flex-start;justify-content:center">
            <img src="${MAP_TAG_ICON}" alt="" style="width:30px;height:38px;display:block;filter:${filter} drop-shadow(0 3px 5px rgba(15,23,42,.22));" />
          </div>
        </div>
      `,
      className: '',
      iconSize: [label ? 96 : 30, label ? 56 : 38],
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
