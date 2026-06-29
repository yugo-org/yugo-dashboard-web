import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { environment } from '../../../../environments/environment';
import { ApiUser, UsersFilterParams } from '../types';

@Injectable({ providedIn: 'root' })
export class ApiUsersService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  getUsers(params?: UsersFilterParams) {
    void params;
    return this._http.get<ApiUser[]>(`${this._base}/users`);
  }

  deleteUser(userId: string) {
    return this._http.delete<void>(`${this._base}/users/${userId}`);
  }

  toggleUserActive(userId: string, active: boolean) {
    return this._http.patch<void>(`${this._base}/users/${userId}/active`, {}, { params: { active: String(active) } });
  }
}
