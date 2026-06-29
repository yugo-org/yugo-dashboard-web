import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthUser } from '@core/auth/auth.models';
import {
  AddMemberPayload,
  CreateOperatorPayload,
  CreateOrgPayload,
  OrgMember,
  Organization,
  OrganizationFilterParams,
  OrganizationPageResponse,
} from '@shared/models/organization';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrganizationsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getOrganizations(params: OrganizationFilterParams = {}) {
    return this._http.get<OrganizationPageResponse>(`${this._base}/organizations`, {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
  }

  getOrganization(orgId: string) {
    return this._http.get<Organization>(`${this._base}/organizations/${orgId}`);
  }

  createOrganization(payload: CreateOrgPayload) {
    return this._http.post<Organization>(`${this._base}/organizations`, payload);
  }

  getOrgMembers(orgId: string) {
    return this._http.get<OrgMember[]>(`${this._base}/organizations/${orgId}/members`);
  }

  addOrgMember(orgId: string, payload: AddMemberPayload) {
    return this._http.post<void>(`${this._base}/organizations/${orgId}/members`, payload);
  }

  removeOrgMember(orgId: string, userId: string) {
    return this._http.delete<void>(`${this._base}/organizations/${orgId}/members/${userId}`);
  }

  createOperator(payload: CreateOperatorPayload) {
    return this._http.post<AuthUser>(`${this._base}/operators`, payload);
  }
}
