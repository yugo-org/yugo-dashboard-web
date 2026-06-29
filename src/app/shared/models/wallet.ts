export type WalletTransactionType = 'TOPUP' | 'FARE_DEDUCTION' | 'REFUND' | string;
export type WalletTransactionStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | string;
export type LedgerEntryType = 'CREDIT' | 'DEBIT' | string;
export type PlatformLedgerEntryType = string;

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  amount: number;
  status: WalletTransactionStatus;
  createdAt: string;
  paymentUrl?: string | null;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry {
  id: string;
  walletId: string;
  transactionId: string;
  entryType: LedgerEntryType;
  amount: number;
  balanceSnapshot: number;
  createdAt: string;
}

export interface PlatformLedgerEntry {
  id: string;
  txRef: string;
  accountType: string;
  accountId: string;
  entryType: PlatformLedgerEntryType;
  amount: number;
  eventType: string;
  tripId?: string | null;
  createdAt: string;
}

export interface OperatorBalanceSummary {
  balance?: number | string | null;
  currency?: string | null;
  [key: string]: string | number | null | undefined;
}

export interface PlatformRevenueSummary {
  totalRevenue?: number | string | null;
  currency?: string | null;
  [key: string]: string | number | null | undefined;
}
