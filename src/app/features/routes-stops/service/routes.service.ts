import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AddRouteStopPayload,
  CreateRoutePayload,
  CreateStopPayload,
  PageResponse,
  Route,
  RouteDetail,
  RouteFilterParams,
  RouteStop,
  RouteWithStops,
  Stop,
  StopFilterParams,
  UpdateRoutePayload,
  UpdateRouteStopPayload,
} from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RoutesService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getRoutes(params?: RouteFilterParams) {
    const query: Record<string, string> = {};
    if (params?.name) query['name'] = params.name;
    if (params?.code) query['code'] = params.code;
    if (params?.routeId) query['routeId'] = params.routeId;
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    return this._http.get<PageResponse<Route>>(`${this._base}/routes`, { params: query });
  }

  getRoute(routeId: string) {
    return this._http.get<RouteDetail>(`${this._base}/routes/${routeId}`);
  }

  getRouteWithStops(routeId: string) {
    return this._http.get<RouteWithStops>(`${this._base}/routes/${routeId}/with-stops`);
  }

  createRoute(payload: CreateRoutePayload) {
    return this._http.post<Route>(`${this._base}/routes`, payload);
  }

  updateRoute(routeId: string, payload: UpdateRoutePayload) {
    return this._http.patch<Route>(`${this._base}/routes/${routeId}`, payload);
  }

  activateRoute(routeId: string) {
    return this._http.patch<void>(`${this._base}/routes/${routeId}/activate`, {});
  }

  deactivateRoute(routeId: string) {
    return this._http.patch<void>(`${this._base}/routes/${routeId}/deactivate`, {});
  }

  getRouteStops(routeId: string) {
    return this._http.get<RouteStop[]>(`${this._base}/routes/${routeId}/stops`);
  }

  addRouteStop(routeId: string, payload: AddRouteStopPayload) {
    return this._http.post<void>(`${this._base}/routes/${routeId}/stops`, payload);
  }

  removeRouteStop(routeId: string, stopId: string) {
    return this._http.delete<void>(`${this._base}/routes/${routeId}/stops/${stopId}`);
  }

  updateRouteStop(routeId: string, stopId: string, payload: UpdateRouteStopPayload) {
    return this._http.patch<void>(`${this._base}/routes/${routeId}/stops/${stopId}`, payload);
  }

  getStops(params?: StopFilterParams) {
    const query: Record<string, string> = {};
    if (params?.name) query['name'] = params.name;
    if (params?.code) query['code'] = params.code;
    if (params?.stopClass) query['stopClass'] = params.stopClass;
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    return this._http.get<PageResponse<Stop>>(`${this._base}/stops`, { params: query });
  }

  createStop(payload: CreateStopPayload) {
    return this._http.post<Stop>(`${this._base}/stops`, payload);
  }

  updateStop(stopId: string, payload: Partial<CreateStopPayload>) {
    return this._http.patch<Stop>(`${this._base}/stops/${stopId}`, payload);
  }

  deleteStop(stopId: string) {
    return this._http.delete<void>(`${this._base}/stops/${stopId}`);
  }
}
