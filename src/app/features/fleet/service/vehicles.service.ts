import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateVehiclePayload, Vehicle, VehicleFilterParams, VehiclePageResponse } from '@shared/models/vehicle';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VehiclesService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/vehicles`;

  getVehicles(params: VehicleFilterParams = {}) {
    const query: Record<string, string> = {};
    if (params.status) query['status'] = params.status;
    if (params.vehicleType) query['vehicleType'] = params.vehicleType;
    if (params.orgId) query['orgId'] = params.orgId;
    if (params.page !== undefined) query['page'] = String(params.page);
    if (params.size !== undefined) query['size'] = String(params.size);
    if (params.sort) query['sort'] = params.sort;

    return this._http.get<VehiclePageResponse>(this._base, { params: query });
  }

  getVehicle(vehicleId: string) {
    return this._http.get<Vehicle>(`${this._base}/${vehicleId}`);
  }

  createVehicle(payload: CreateVehiclePayload) {
    return this._http.post<Vehicle>(this._base, payload);
  }

  deleteVehicle(vehicleId: string) {
    return this._http.delete<void>(`${this._base}/${vehicleId}`);
  }
}
