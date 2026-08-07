import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { PageResponse } from '@shared/models/route-stop';
import {
  CreateHoldRequest,
  LedgerEntry,
  OperatorBalanceSummary,
  PlatformLedgerEntry,
  PlatformLedgerFilterParams,
  PlatformLedgerSummary,
  PlatformRevenueSummary,
  TopupRequest,
  TopupResponse,
  TravelHold,
  Wallet,
  WalletBalance,
  WalletTransaction,
  WalletTransactionDetail,
} from '@shared/models/wallet';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WalletsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/wallets`;
  private readonly _holdBase = `${environment.apiBase}/api/v1/wallet`;
  private readonly _ledgerBase = `${environment.apiBase}/api/v1/ledger`;

  // ---- Passenger (self) endpoints ----

  getBalance() {
    return this._http.get<WalletBalance>(`${this._base}/balance`);
  }

  getUserTransactions(params?: { page?: number; size?: number; sort?: string }) {
    return this._http.get<PageResponse<WalletTransaction>>(`${this._base}/transactions/user`, {
      params: {
        page: String(params?.page ?? 0),
        size: String(params?.size ?? 20),
        sort: params?.sort ?? 'createdAt,desc',
      },
    });
  }

  topup(payload: TopupRequest) {
    // Idempotency-Key must be a valid UUID (backend stores it in a UUID column).
    const idempotencyKey =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
            const r = (Math.random() * 16) | 0;
            const v = ch === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
          });
    return this._http.post<TopupResponse>(`${this._base}/topup`, payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }

  createHold(payload: CreateHoldRequest) {
    return this._http.post<TravelHold>(`${this._holdBase}/holds`, payload);
  }

  getHold(holdId: string) {
    return this._http.get<TravelHold>(`${this._holdBase}/holds/${holdId}`);
  }

  getTransactions(params?: { page?: number; size?: number; sort?: string }) {
    return this._http.get<PageResponse<WalletTransaction>>(`${this._base}/transactions`, {
      params: {
        page: String(params?.page ?? 0),
        size: String(params?.size ?? 20),
        sort: params?.sort ?? 'createdAt,desc',
      },
    });
  }

  getTransaction(transactionId: string) {
    return this._http.get<WalletTransactionDetail>(`${this._base}/transactions/${transactionId}`);
  }

  getWallets(params?: { page?: number; size?: number; sort?: string }) {
    return this._http.get<PageResponse<Wallet>>(this._base, {
      params: {
        page: String(params?.page ?? 0),
        size: String(params?.size ?? 20),
        sort: params?.sort ?? 'createdAt,desc',
      },
    });
  }

  getWalletByUserId(userId: string) {
    return this._http.get<Wallet>(`${this._base}/${userId}`);
  }

  getLedgerEntries(params?: { page?: number; size?: number; sort?: string }) {
    return this._http.get<PageResponse<LedgerEntry>>(`${this._base}/ledgers`, {
      params: {
        page: String(params?.page ?? 0),
        size: String(params?.size ?? 20),
        sort: params?.sort ?? 'createdAt,desc',
      },
    });
  }

  getPlatformLedgerEntries(params: PlatformLedgerFilterParams) {
    return this._http.get<PageResponse<PlatformLedgerEntry>>(`${this._ledgerBase}/entries`, {
      params: this.cleanParams(params),
    });
  }

  getPlatformLedgerSummary(params?: { from?: string; to?: string }) {
    return this._http.get<PlatformLedgerSummary | OperatorBalanceSummary | PlatformRevenueSummary>(
      `${this._ledgerBase}/summary`,
      {
        params: this.cleanParams(params ?? {}),
      }
    );
  }

  private cleanParams<T extends object>(params: T): Record<string, string> {
    return Object.fromEntries(
      Object.entries(params as Record<string, string | number | undefined | null>)
        .filter(([, value]) => value !== undefined && value !== null && String(value).length > 0)
        .map(([key, value]) => [key, String(value)])
    );
  }
}
