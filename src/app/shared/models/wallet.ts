export type WalletTransactionType = 'TOPUP' | 'FARE' | string;
export type WalletTransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | string;
export type LedgerEntryType = 'CREDIT' | 'DEBIT' | string;
export type PlatformLedgerEntryType = string;
export type PlatformLedgerAccountType = 'PASSENGER' | 'OPERATOR' | 'PLATFORM' | string;
export type PlatformLedgerEventType = 'FARE' | 'SETTLEMENT' | 'REFUND' | 'COMMISSION' | string;

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  amount: number;
  status: WalletTransactionStatus;
  referenceId?: string | null;
  createdAt: string;
}

export interface WalletBalance {
  balance: number;
  currency: string;
}

export interface TopupRequest {
  amount: number;
}

export interface TopupResponse extends WalletTransaction {
  paymentUrl?: string | null;
}

export type TravelHoldStatus = 'ACTIVE' | 'SETTLED' | 'EXPIRED' | 'REVOKED' | string;

export interface TravelHold {
  holdId: string;
  lockedAmount: number;
  remainingAmount: number;
  settledAmount: number;
  status: TravelHoldStatus;
  expiresAt: string;
  createdAt: string;
  holdToken?: string | null;
}

export interface CreateHoldRequest {
  amount: number;
  validityHours?: number;
}

export interface Wallet {
  id: string;
  userId: string;
  userFullName?: string | null;
  userPhone?: string | null;
  userRole?: string | null;
  balance: number;
  lockedBalance?: number | null;
  currency: string;
  version?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
export interface WalletTransactionDetail extends WalletTransaction {
  walletId: string;
  externalId: string | null;
  paymentUrl: string | null;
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
  accountType: PlatformLedgerAccountType;
  accountId: string;
  entryType: PlatformLedgerEntryType;
  amount: number;
  eventType: PlatformLedgerEventType;
  tripId?: string | null;
  createdAt: string;
}

export interface PlatformLedgerFilterParams {
  accountType?: PlatformLedgerAccountType;
  accountId?: string;
  eventType?: PlatformLedgerEventType;
  entryType?: LedgerEntryType;
  tripId?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface PlatformLedgerSummary {
  balance?: number | string | null;
  totalRevenue?: number | string | null;
  currency?: string | null;
  accountType?: PlatformLedgerAccountType | null;
  [key: string]: string | number | null | undefined;
}

export interface OperatorBalanceSummary {
  balance?: number | string | null;
  currency?: string | null;
  accountType?: PlatformLedgerAccountType | null;
  [key: string]: string | number | null | undefined;
}

export interface PlatformRevenueSummary {
  totalRevenue?: number | string | null;
  currency?: string | null;
  accountType?: PlatformLedgerAccountType | null;
  [key: string]: string | number | null | undefined;
}
