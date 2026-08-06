import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { AssignmentPage, CreateAssignmentPayload, OperatorAssignment } from '@shared/models/assignment';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AssignmentsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/operator-assignments`;

  list(page = 0, size = 50) {
    return this._http.get<AssignmentPage>(this._base, {
      params: { page: String(page), size: String(size) },
    });
  }

  create(payload: CreateAssignmentPayload) {
    return this._http.post<OperatorAssignment>(this._base, payload);
  }
}
