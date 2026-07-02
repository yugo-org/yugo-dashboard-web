// Mirrors backend enums (yugo-auth): DocumentType, VerificationRequestType.
export type DocumentType =
  | 'CITIZENSHIP'
  | 'PASSPORT'
  | 'DRIVER_LICENSE'
  | 'STUDENT_ID'
  | 'SENIOR_CITIZEN_ID'
  | 'DISABILITY_CERTIFICATE'
  | 'PHOTO'
  | 'OTHER';

export type VerificationRequestType =
  | 'IDENTITY_VERIFICATION'
  | 'STUDENT_DISCOUNT'
  | 'SENIOR_DISCOUNT'
  | 'DISABILITY_DISCOUNT';

export interface DocumentUploadResponse {
  documentId: string;
  message?: string | null;
}

export interface SubmitVerificationRequest {
  userId: string;
  fullName: string;
  phone: string;
  requestType: VerificationRequestType;
  documentIds: string[];
  remarks?: string;
}

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | string;

export interface VerificationRequestResponse {
  requestId: string;
  userId?: string | null;
  requestType?: VerificationRequestType | null;
  status?: VerificationStatus | null;
  message?: string | null;
  createdAt?: string | null;
}

export const DOCUMENT_TYPES: DocumentType[] = [
  'CITIZENSHIP',
  'PASSPORT',
  'DRIVER_LICENSE',
  'STUDENT_ID',
  'SENIOR_CITIZEN_ID',
  'DISABILITY_CERTIFICATE',
];

export const KYC_REQUEST_TYPES: VerificationRequestType[] = [
  'IDENTITY_VERIFICATION',
  'STUDENT_DISCOUNT',
  'SENIOR_DISCOUNT',
  'DISABILITY_DISCOUNT',
];
