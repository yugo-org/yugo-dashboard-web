import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import * as L from 'leaflet';
import { toast } from '@spartan-ng/brain/sonner';
import { environment } from '../../../environments/environment';
import { FleetStatus, TrackingService } from '@core/services/tracking.service';
import { ErrorState } from '@shared/components/error-state/error-state';
import { AuthService } from '@core/auth/auth-service';

interface RouteOption {
  routeId: string;
  code: string;
  name: string;
}

@Component({
  selector: 'app-tracking-page',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule, ErrorState],
  template: `
    <div class="mx-auto flex max-w-5xl flex-col gap-6 p-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold">Live Tracking</h1>
          <p class="text-muted-foreground text-sm">Buses reporting GPS in the last 10 minutes.</p>
        </div>
        <span class="text-muted-foreground text-xs">
          {{ onlineCount() }}/{{ fleet().length }} online · auto-refresh 8s
        </span>
      </div>

      @if (loadError()) {
        <adm-error-state (retry)="refresh()" />
      }

      <!-- Live map of all buses -->
      <div class="bg-card overflow-hidden rounded-lg border">
        <div #map style="height: 380px; width: 100%;"></div>
      </div>

      <!-- Assign (admin / owner only) -->
      @if (canAssign()) {
        <div class="bg-card rounded-lg border p-4">
          <h2 class="mb-3 text-sm font-semibold">Assign a bus to a route</h2>
          <p class="text-muted-foreground mb-3 text-xs">
            Link a GPS device / vehicle id to a route so its positions are tracked. A device
            reporting for an unassigned bus is ignored.
          </p>
          <div class="flex flex-wrap items-end gap-3">
            <label class="flex flex-col gap-1 text-xs">
              Bus / device id
              <input
                class="border-input h-9 w-56 rounded-md border px-3 text-sm"
                placeholder="e.g. BA-2-KHA-1001"
                [(ngModel)]="busId"
              />
            </label>
            <label class="flex flex-col gap-1 text-xs">
              Route
              <select class="border-input h-9 w-64 rounded-md border px-3 text-sm" [(ngModel)]="routeId">
                <option value="">Select a route…</option>
                @for (r of routes(); track r.routeId) {
                  <option [value]="r.routeId">{{ r.code }} — {{ r.name }}</option>
                }
              </select>
            </label>
            <button
              class="bg-primary text-primary-foreground h-9 rounded-md px-4 text-sm font-medium disabled:opacity-50"
              [disabled]="!busId || !routeId || assigning()"
              (click)="assign()"
            >
              {{ assigning() ? 'Assigning…' : 'Assign' }}
            </button>
          </div>
        </div>
      }

      <!-- Live fleet table -->
      <div class="bg-card overflow-hidden rounded-lg border">
        <table class="w-full text-sm">
          <thead class="bg-muted/40 text-muted-foreground text-left text-xs">
            <tr>
              <th class="px-4 py-2">Bus</th>
              <th class="px-4 py-2">Route</th>
              <th class="px-4 py-2">Position</th>
              <th class="px-4 py-2">Last seen</th>
              <th class="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (b of fleet(); track b.busId) {
              <tr class="border-t">
                <td class="px-4 py-2 font-medium">{{ b.busId }}</td>
                <td class="px-4 py-2 text-muted-foreground">{{ routeLabel(b.routeId) }}</td>
                <td class="px-4 py-2 text-muted-foreground">
                  {{ b.lat != null ? (b.lat | number: '1.4-4') + ', ' + (b.lon | number: '1.4-4') : '—' }}
                </td>
                <td class="px-4 py-2 text-muted-foreground">
                  {{ b.lastSeen ? (b.lastSeen | date: 'shortTime') : '—' }}
                </td>
                <td class="px-4 py-2">
                  <span
                    class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    [class]="b.online ? 'bg-green-500/15 text-green-600' : 'bg-muted text-muted-foreground'"
                  >
                    {{ b.online ? 'Online' : 'Offline' }}
                  </span>
                </td>
              </tr>
            }
            @if (fleet().length === 0) {
              <tr>
                <td colspan="5" class="text-muted-foreground px-4 py-8 text-center text-sm">
                  No buses reporting right now.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export default class TrackingPage implements OnInit, AfterViewInit, OnDestroy {
  private readonly _tracking = inject(TrackingService);
  private readonly _http = inject(HttpClient);
  private readonly _auth = inject(AuthService);

  private readonly _mapEl = viewChild<ElementRef<HTMLDivElement>>('map');

  protected readonly fleet = signal<FleetStatus[]>([]);
  protected readonly routes = signal<RouteOption[]>([]);
  protected readonly assigning = signal(false);
  protected readonly loadError = signal(false);
  protected busId = '';
  protected routeId = '';

  protected readonly canAssign = computed(() => {
    const role = this._auth.currentUser()?.role;
    return role === 'ADMIN' || role === 'ORG_OWNER' || role === 'ORG_MANAGER';
  });

  private _map: L.Map | null = null;
  private _busLayer: L.LayerGroup | null = null;
  private _timer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.loadRoutes();
    this.refresh();
    this._timer = setInterval(() => this.refresh(), 8000);
  }

  ngAfterViewInit(): void {
    const el = this._mapEl()?.nativeElement;
    if (!el) return;
    this._map = L.map(el, { zoomControl: true }).setView([27.7089, 85.3206], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    }).addTo(this._map);
    this._busLayer = L.layerGroup().addTo(this._map);
    this.drawBuses();
  }

  ngOnDestroy(): void {
    if (this._timer) clearInterval(this._timer);
    this._map?.remove();
  }

  protected onlineCount(): number {
    return this.fleet().filter((b) => b.online).length;
  }

  protected routeLabel(routeId: string | null): string {
    if (!routeId) return '—';
    const r = this.routes().find((x) => x.routeId === routeId);
    return r ? r.code : routeId.slice(0, 8);
  }

  protected assign(): void {
    if (!this.busId || !this.routeId) return;
    this.assigning.set(true);
    this._tracking.assignBus(this.busId.trim(), this.routeId).subscribe({
      next: () => {
        toast.success(`Assigned ${this.busId} to route`);
        this.busId = '';
        this.assigning.set(false);
        this.refresh();
      },
      error: () => {
        toast.error('Could not assign bus. Admin/owner role required.');
        this.assigning.set(false);
      },
    });
  }

  protected refresh(): void {
    this._tracking.getFleet().subscribe({
      next: (fleet) => {
        this.loadError.set(false);
        this.fleet.set(fleet ?? []);
        this.drawBuses();
      },
      error: () => this.loadError.set(true),
    });
  }

  private drawBuses(): void {
    if (!this._map || !this._busLayer) return;
    this._busLayer.clearLayers();
    const pts: L.LatLngExpression[] = [];
    for (const b of this.fleet()) {
      if (b.lat == null || b.lon == null) continue;
      pts.push([b.lat, b.lon]);
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:14px;height:14px;border-radius:50%;border:2px solid #fff;background:${
          b.online ? '#16a34a' : '#9ca3af'
        };box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      L.marker([b.lat, b.lon], { icon })
        .bindPopup(`<b>${b.busId}</b><br/>${this.routeLabel(b.routeId)}`)
        .addTo(this._busLayer);
    }
    if (pts.length > 0) this._map.fitBounds(L.latLngBounds(pts).pad(0.3), { maxZoom: 15 });
  }

  private loadRoutes(): void {
    this._http
      .get<{ content?: RouteOption[] } | RouteOption[]>(`${environment.apiBase}/api/v1/routes`, {
        params: { size: '200' },
      })
      .subscribe({
        next: (res) => {
          const list = Array.isArray(res) ? res : (res.content ?? []);
          this.routes.set(list);
        },
        error: () => {},
      });
  }
}
