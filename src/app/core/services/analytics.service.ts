import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AnalyticsDashboardResponse,
  AnalyticsObjectResponse,
  AnalyticsTrendParams,
  AnalyticsTrendResponse,
} from '@shared/models/analytics';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/analytics`;

  getDashboard() {
    return this._http.get<AnalyticsDashboardResponse>(`${this._base}/dashboard`);
  }

  getTrends(params?: AnalyticsTrendParams) {
    return this._http.get<AnalyticsTrendResponse>(`${this._base}/trends`, {
      params: this.cleanParams({
        metric: params?.metric ?? 'TRIPS',
        granularity: params?.granularity ?? 'DAY',
        from: params?.from,
        to: params?.to,
      }),
    });
  }

  getRoutePerformance() {
    return this._http.get<AnalyticsObjectResponse>(`${this._base}/routes`);
  }

  getFleetStatus() {
    return this._http.get<AnalyticsObjectResponse>(`${this._base}/fleet`);
  }

  private cleanParams(params: Record<string, string | number | undefined | null>): Record<string, string> {
    return Object.fromEntries(
      Object.entries(params)
        .filter(([, value]) => value !== undefined && value !== null && String(value).length > 0)
        .map(([key, value]) => [key, String(value)])
    );
  }
}
