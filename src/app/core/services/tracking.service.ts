import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface FleetStatus {
  busId: string;
  routeId: string | null;
  assignedAt: string | null;
  lat: number | null;
  lon: number | null;
  lastSeen: string | null;
  online: boolean;
}

export interface BusPosition {
  busId: string;
  lat: number;
  lon: number;
  observedAt: string;
}

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/tracking`;

  /** All active buses with last known position + online status (available to any user). */
  getFleet() {
    return this._http.get<FleetStatus[]>(`${this._base}/positions`);
  }

  /** Live positions of buses on a route (last 10 min). */
  getRoutePositions(routeId: string) {
    return this._http.get<BusPosition[]>(`${this._base}/buses/${routeId}/positions`);
  }

  /** Link a bus (GPS device / vehicle id) to a route so its positions are tracked. */
  assignBus(busId: string, routeId: string) {
    return this._http.post<void>(`${this._base}/buses/${encodeURIComponent(busId)}/assign`, null, {
      params: { routeId },
    });
  }

  /** Reset a bus's tracking/segment state. */
  clearBusState(busId: string) {
    return this._http.delete<void>(`${this._base}/buses/${encodeURIComponent(busId)}/state`);
  }
}
