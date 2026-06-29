import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AddRouteStopPayload,
  CreateRoutePayload,
  CreateStopPayload,
  Route,
  RouteDetail,
  RouteStop,
  RouteWithStops,
  Stop,
  UpdateRoutePayload,
  UpdateRouteStopPayload,
} from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RoutesService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getRoutes() {
    return this._http.get<Route[]>(`${this._base}/routes`);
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

  getStops() {
    return this._http.get<Stop[]>(`${this._base}/stops`);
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

  updateRouteStop(routeId: string, stopId: string, payload: UpdateRouteStopPayload) {
    return this._http.patch<void>(`${this._base}/routes/${routeId}/stops/${stopId}`, payload);
  }
}
