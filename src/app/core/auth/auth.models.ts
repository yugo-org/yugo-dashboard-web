export type AuthRole = 'PASSENGER' | 'ADMIN' | 'OPERATOR' | 'ORG_OWNER' | 'ORG_MANAGER' | 'CONDUCTOR' | 'DRIVER';
export type UserType = 'REGULAR' | 'STUDENT' | 'ELDERLY' | 'DISABLED';
export type OtpType = 'PHONE' | 'EMAIL' | 'PASSWORD_RESET';

export interface AuthUser {
  id: string;
  phone: string;
  fullName: string;
  role: AuthRole;
  userType: UserType;
  userVerificationStatus?: string;
  isActive?: boolean;
  active?: boolean;
  orgId?: string | null;
  orgRole?: string | null;
}

export interface AuthLoginRequest {
  phone: string;
  password: string;
}

export interface AuthRegisterRequest {
  phone: string;
  password: string;
  fullName: string;
  userType?: UserType;
}

export interface AuthOtpRequest {
  recipient: string;
  type: OtpType;
}

export interface AuthOtpVerifyRequest extends AuthOtpRequest {
  code: string;
}

export interface AuthPasswordResetRequest {
  phone: string;
}

export interface AuthPasswordResetConfirmRequest {
  phone: string;
  otp: string;
  newPassword: string;
}

export interface AuthLoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthUser;
}

export interface AuthRefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user?: AuthUser;
}

export interface AuthOtpResponse {
  verified: boolean;
  message: string;
}

export interface AuthPasswordResetResponse {
  message: string;
}
