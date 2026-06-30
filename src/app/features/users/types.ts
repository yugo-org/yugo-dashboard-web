export interface ApiUser {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  avatarUrl?: string | null;
  role: string;
  userType: string;
  kycStatus: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  active: boolean;
  createdAt?: string | null;
  failedVerificationAttempts?: number | null;
  verificationLockUntil?: string | null;
  updatedAt?: string | null;
}

export interface UsersFilterParams {
  fullName?: string;
  phone?: string;
  role?: string;
  userType?: string;
  kycStatus?: string;
  isActive?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | string;

export interface VerificationDocument {
  docId: string;
  docType: string;
  s3Path: string;
}

export interface VerificationRequest {
  requestId: string;
  status: VerificationStatus;
  requestType: string;
  documents: VerificationDocument[];
  createdAt: string;
}

export interface VerificationReviewPayload {
  approved: boolean;
  remarks?: string;
}
