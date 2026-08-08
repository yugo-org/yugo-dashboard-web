import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';

export interface Ticket {
  holdId: string;
  lockedAmount: number;
  remainingAmount: number;
  settledAmount: number;
  status: string;
  expiresAt: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class TicketsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/wallet/holds`;

  /** Every ticket across passengers — support/audit view. */
  listAll() {
    return this._http.get<Ticket[]>(`${this._base}/all`);
  }
}
