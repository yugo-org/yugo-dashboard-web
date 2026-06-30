import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { PageResponse } from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';
import { ApiUser, UsersFilterParams, VerificationRequest, VerificationReviewPayload } from '../types';

@Injectable({ providedIn: 'root' })
export class ApiUsersService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getUsers(params?: UsersFilterParams) {
    const query: Record<string, string> = {};
    if (params?.fullName) query['fullName'] = params.fullName;
    if (params?.phone) query['phone'] = params.phone;
    if (params?.role) query['role'] = params.role;
    if (params?.userType) query['userType'] = params.userType;
    if (params?.kycStatus) query['kycStatus'] = params.kycStatus;
    if (params?.isActive !== undefined) query['isActive'] = String(params.isActive);
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.size !== undefined) query['size'] = String(params.size);
    if (params?.sort) query['sort'] = params.sort;
    return this._http.get<PageResponse<ApiUser>>(`${this._base}/users`, { params: query });
  }

  getUser(userId: string) {
    return this._http.get<ApiUser>(`${this._base}/users/${userId}`);
  }

  deleteUser(userId: string) {
    return this._http.delete<void>(`${this._base}/users/${userId}`);
  }

  toggleUserActive(userId: string, active: boolean) {
    return this._http.patch<void>(`${this._base}/users/${userId}/active`, {}, { params: { active: String(active) } });
  }

  updateUserPassword(userId: string, newPassword: string) {
    return this._http.patch<void>(`${this._base}/users/${userId}/password`, { newPassword });
  }

  updateUserProfile(userId: string, payload: { fullName: string; email?: string | null; avatarUrl?: string | null }) {
    return this._http.patch<void>(`${this._base}/users/${userId}`, payload);
  }

  getVerificationRequests() {
    return this._http.get<VerificationRequest[]>(`${this._base}/verification/requests`);
  }

  reviewVerificationRequest(requestId: string, payload: VerificationReviewPayload) {
    return this._http.post<void>(`${this._base}/verification/${requestId}/review`, payload);
  }
}
