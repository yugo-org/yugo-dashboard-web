import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';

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
}
