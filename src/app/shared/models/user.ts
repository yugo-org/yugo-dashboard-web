export const USER_ROLES = ['PASSENGER', 'ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'] as const;
export const USER_STATUSES = ['active', 'inactive', 'pending'] as const;

export type UserRole = (typeof USER_ROLES)[number] | 'super_admin' | 'admin' | 'operator' | 'user' | 'manager';
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  avatar: string;
  name: string;
  email: string;
  phoneNumber: string;
  country?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  orgId?: string | null;
}
