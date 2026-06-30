import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { PageResponse } from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';
import { PassengerTrip, TripPageParams, VehicleTrip, VehicleTripFilterParams } from '../types';

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getTrips(params?: TripPageParams) {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips`, { params: this.pageParams(params) });
  }

  getUserTrips(userId: string, params?: TripPageParams) {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips/user`, {
      headers: { 'X-User-Id': userId },
      params: this.pageParams(params),
    });
  }

  getActiveTrip(userId: string) {
    return this._http.get<PassengerTrip | Record<string, never>>(`${this._base}/trips/active`, {
      headers: { 'X-User-Id': userId },
    });
  }

  getAllActiveTrips() {
    return this._http.get<PassengerTrip[]>(`${this._base}/trips/active/all`);
  }

  getVehicleTrips(params?: VehicleTripFilterParams) {
    const query = this.pageParams(params);
    if (params?.vehicleId) query['vehicleId'] = params.vehicleId;
    if (params?.operatorId) query['operatorId'] = params.operatorId;
    if (params?.status) query['status'] = params.status;
    return this._http.get<PageResponse<VehicleTrip>>(`${this._base}/vehicle-trips`, { params: query });
  }

  getActiveVehicleTrip(vehicleId: string) {
    return this._http.get<VehicleTrip | Record<string, never>>(`${this._base}/vehicle-trips/${vehicleId}/active`);
  }

  private pageParams(params?: TripPageParams): Record<string, string> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    if (params?.sort) query['sort'] = params.sort;
    return query;
  }
}
