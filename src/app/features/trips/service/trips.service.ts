import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { PageResponse } from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';
import { PassengerTrip, TripDetail, TripPageParams, VehicleTrip, VehicleTripFilterParams } from '../types';

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getTrips(params?: TripPageParams) {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips`, { params: this.pageParams(params) });
  }

  getTripDetail(tripId: string) {
    return this._http.get<TripDetail>(`${this._base}/trips/${tripId}`);
  }

  getUserTrips(userId: string, params?: TripPageParams) {
    return this.getTrips({ ...params, userId });
  }

  /**
   * Authenticated passenger's own trip history.
   * Backend `GET /api/v1/trips` auto-scopes to the caller's own trips when
   * X-User-Role is PASSENGER (userId/vehicleId filters are ignored server-side).
   */
  getMyTrips(params?: TripPageParams) {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips`, {
      params: this.pageParams(params),
    });
  }

  getActiveTrip(userId: string) {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips`, {
      params: this.pageParams({ userId, status: 'STARTED', page: 0, size: 1, sort: 'startedAt,desc' }),
    });
  }

  getAllActiveTrips() {
    return this._http.get<PageResponse<PassengerTrip>>(`${this._base}/trips`, {
      params: this.pageParams({ status: 'STARTED', page: 0, size: 20, sort: 'startedAt,desc' }),
    });
  }

  getVehicleTrips(params?: VehicleTripFilterParams) {
    return this._http.get<PageResponse<VehicleTrip>>(`${this._base}/vehicle-trips`, {
      params: this.vehicleTripParams(params),
    });
  }

  private pageParams(params?: TripPageParams): Record<string, string> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    if (params?.sort) query['sort'] = params.sort;
    if (params?.userId) query['userId'] = params.userId;
    if (params?.vehicleId) query['vehicleId'] = params.vehicleId;
    if (params?.status) query['status'] = params.status;
    return query;
  }

  private vehicleTripParams(params?: VehicleTripFilterParams): Record<string, string> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    if (params?.sort) query['sort'] = params.sort;
    if (params?.vehicleId) query['vehicleId'] = params.vehicleId;
    if (params?.operatorId) query['operatorId'] = params.operatorId;
    if (params?.status) query['status'] = params.status;
    return query;
  }
}
