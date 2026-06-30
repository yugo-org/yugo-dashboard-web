import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  LedgerEntry,
  OperatorBalanceSummary,
  PlatformLedgerFilterParams,
  PlatformLedgerEntry,
  PlatformLedgerSummary,
  PlatformRevenueSummary,
  Wallet,
  WalletTransaction,
  WalletTransactionDetail
} from '@shared/models/wallet';
import { PageResponse } from '@shared/models/route-stop';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WalletsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/wallets`;
  private readonly _ledgerBase = `${environment.apiBase}/api/v1/ledger`;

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
    return this._http.get<PlatformLedgerSummary | OperatorBalanceSummary | PlatformRevenueSummary>(`${this._ledgerBase}/summary`, {
      params: this.cleanParams(params ?? {}),
    });
  }

  private cleanParams<T extends object>(params: T): Record<string, string> {
    return Object.fromEntries(
      Object.entries(params as Record<string, string | number | undefined | null>)
        .filter(([, value]) => value !== undefined && value !== null && String(value).length > 0)
        .map(([key, value]) => [key, String(value)])
    );
  }
}
