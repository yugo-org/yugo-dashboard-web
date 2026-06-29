export interface ApiUser {
  id: string;
  fullName: string;
  phone: string;
  role: string;
  userType: string;
  userVerificationStatus: string;
  active: boolean;
}

export interface UsersFilterParams {
  fullName?: string;
  phone?: string;
  role?: string;
  userType?: string;
  userVerificationStatus?: string;
  isActive?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}
