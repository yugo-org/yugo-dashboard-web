import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { PageResponse, Stop, StopFilterParams } from '@shared/models/route-stop';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StopsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getStops(params?: StopFilterParams) {
    const query: Record<string, string> = {};
    if (params?.name) query['name'] = params.name;
    if (params?.code) query['code'] = params.code;
    if (params?.stopClass) query['stopClass'] = params.stopClass;
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    return this._http.get<PageResponse<Stop>>(`${this._base}/stops`, { params: query });
  }

  getNearestStop(lat: number, lon: number, routeId?: string) {
    const query: Record<string, string> = {
      lat: String(lat),
      lon: String(lon),
    };
    if (routeId) query['routeId'] = routeId;
    return this._http.get<Stop>(`${this._base}/stops/nearest`, { params: query });
  }
}
