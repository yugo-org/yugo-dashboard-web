import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  DocumentType,
  DocumentUploadResponse,
  SubmitVerificationRequest,
  VerificationRequestResponse,
} from '@shared/models/verification';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VerificationService {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBase}/api/v1`;

  uploadDocument(input: { userId: string; documentType: DocumentType; file: File; purpose: string; description?: string }) {
    const formData = new FormData();
    formData.append('userId', input.userId);
    formData.append('documentType', input.documentType);
    formData.append('file', input.file);
    formData.append('purpose', input.purpose);
    if (input.description) {
      formData.append('description', input.description);
    }
    return this._http.post<DocumentUploadResponse>(`${this._base}/documents/upload`, formData);
  }

  submitVerification(payload: SubmitVerificationRequest) {
    return this._http.post<VerificationRequestResponse>(`${this._base}/verification/request`, payload);
  }

  /** Current user's own verification requests (gateway-scoped). */
  getMyRequests(userId: string) {
    return this._http.get<VerificationRequestResponse[]>(`${this._base}/verification/user/${userId}`);
  }
}
