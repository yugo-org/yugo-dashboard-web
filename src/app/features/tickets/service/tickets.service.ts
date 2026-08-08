import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { PageResponse } from '@shared/models/route-stop';
import { environment } from '../../../../environments/environment';

export interface Ticket {
  holdId: string;
  userId?: string | null;
  lockedAmount: number;
  remainingAmount: number;
  settledAmount: number;
  releasedAmount?: number | null;
  status: string;
  expiresAt: string;
  createdAt: string;
}

/** A ride a ticket paid for — where its locked value went. */
export interface TicketUsage {
  tripId: string;
  discountedFare: number | null;
  baseFare: number | null;
  status: string;
  startedAt: string;
  completedAt: string | null;
}

export interface TicketQuery {
  status?: string;
  userId?: string;
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class TicketsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/wallet/holds`;

  /** Every ticket across passengers — support and audit view. */
  listAll(query: TicketQuery = {}) {
    const params: Record<string, string> = {
      page: String(query.page ?? 0),
      size: String(query.size ?? 20),
    };
    if (query.status) params['status'] = query.status;
    if (query.userId) params['userId'] = query.userId;
    return this._http.get<PageResponse<Ticket>>(`${this._base}/all`, { params });
  }

  get(holdId: string) {
    return this._http.get<Ticket>(`${this._base}/${holdId}`);
  }

  /** Rides paid for out of one ticket. Lives on the trip service, not the wallet. */
  usage(holdId: string, page = 0, size = 20) {
    return this._http.get<PageResponse<TicketUsage>>(
      `${environment.apiBase}/api/v1/trips/by-ticket/${holdId}`,
      { params: { page: String(page), size: String(size) } },
    );
  }
}
