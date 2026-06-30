import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

import { JourneyPlanRequest, JourneyPlanResponse } from '@shared/models/journey';
import { environment } from '../../../environments/environment';

type JourneyPlanApiResponse = JourneyPlanResponse | JourneyPlanResponse['journeys'];

@Injectable({ providedIn: 'root' })
export class JourneyPlannerService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/routing`;

  planJourney(payload: JourneyPlanRequest) {
    return this._http.post<JourneyPlanApiResponse>(`${this._base}/journeys`, payload).pipe(
      map((response) => Array.isArray(response) ? { journeys: response } : response),
    );
  }
}
