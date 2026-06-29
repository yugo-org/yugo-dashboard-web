import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { FareResult, UserType } from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';

export interface FareCalculateParams {
  routeId: string;
  fromStopId: string;
  toStopId: string;
  userType: UserType;
}

@Injectable({ providedIn: 'root' })
export class FaresService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  calculateFare(params: FareCalculateParams) {
    return this._http.get<FareResult>(`${this._base}/fares/calculate`, { params: { ...params } });
  }
}
