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
