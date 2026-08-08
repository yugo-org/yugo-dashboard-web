import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { PageResponse } from '@shared/models/route-stop';

export interface Device {
  busId: string;
  deviceName: string | null;
  routeId: string | null;
  vehicleId: string | null;
  active: boolean;
  lastSeenAt: string | null;
  online: boolean;
}

export interface DeviceUpsert {
  busId?: string;
  deviceName?: string | null;
  routeId?: string | null;
  vehicleId?: string | null;
  active?: boolean;
}

/** One position report from a device. */
export interface DevicePosition {
  id: number;
  observedAt: string;
  lat: number;
  lon: number;
  speedMps: number | null;
  headingDeg: number | null;
  hdop: number | null;
  satellites: number | null;
  stale: boolean;
}

@Injectable({ providedIn: 'root' })
export class DevicesService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/tracking/devices`;

  list() {
    return this._http.get<Device[]>(this._base);
  }

  register(payload: DeviceUpsert) {
    return this._http.post<Device>(this._base, payload);
  }

  update(busId: string, payload: DeviceUpsert) {
    return this._http.patch<Device>(`${this._base}/${busId}`, payload);
  }

  get(busId: string) {
    return this._http.get<Device>(`${this._base}/${busId}`);
  }

  /** Latest position of whatever tracker is mounted on a vehicle (204 -> null). */
  vehiclePosition(vehicleId: string) {
    return this._http
      .get<DevicePosition | null>(`${environment.apiBase}/api/v1/tracking/vehicles/${vehicleId}/position`, {
        observe: 'response',
      })
      .pipe(map((res) => (res.status === 204 ? null : res.body)));
  }

  positions(busId: string, page: number, size: number) {
    return this._http.get<PageResponse<DevicePosition>>(`${this._base}/${busId}/positions`, {
      params: { page, size },
    });
  }
}
