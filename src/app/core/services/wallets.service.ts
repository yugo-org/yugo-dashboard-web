import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  LedgerEntry,
  OperatorBalanceSummary,
  PlatformLedgerEntry,
  PlatformRevenueSummary,
  Wallet,
  WalletTransaction,
} from '@shared/models/wallet';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WalletsService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1/wallets`;
  private readonly _ledgerBase = `${environment.apiBase}/api/v1/ledger`;

  getTransactions() {
    return this._http.get<WalletTransaction[]>(`${this._base}/transactions`);
  }

  getWallets() {
    return this._http.get<Wallet[]>(this._base);
  }

  getWalletByUserId(userId: string) {
    return this._http.get<Wallet>(`${this._base}/${userId}`);
  }

  getLedgerEntries() {
    return this._http.get<LedgerEntry[]>(`${this._base}/ledgers`);
  }

  getOperatorTransactions(params: { orgId?: string; ownerUserId?: string }) {
    return this._http.get<PlatformLedgerEntry[]>(`${this._ledgerBase}/operator/transactions`, {
      params: this.cleanParams(params),
    });
  }

  getOperatorBalance(params: { orgId?: string; ownerUserId?: string }) {
    return this._http.get<OperatorBalanceSummary>(`${this._ledgerBase}/operator/balance`, {
      params: this.cleanParams(params),
    });
  }

  getPlatformTransactions() {
    return this._http.get<PlatformLedgerEntry[]>(`${this._ledgerBase}/platform/transactions`);
  }

  getPlatformSummary() {
    return this._http.get<PlatformRevenueSummary>(`${this._ledgerBase}/platform/summary`);
  }

  private cleanParams(params: Record<string, string | undefined>): Record<string, string> {
    return Object.fromEntries(
      Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    );
  }
}
