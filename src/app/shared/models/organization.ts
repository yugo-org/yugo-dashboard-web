export type OrgType = string;
export const ORG_TYPES = ['BUS_COMPANY', 'PRIVATE', 'PUBLIC', 'COOPERATIVE'] as const;

export type OrgRole = 'ORG_OWNER' | 'ORG_MANAGER' | 'CONDUCTOR' | 'DRIVER';
export const ORG_ROLES: OrgRole[] = ['ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'];
export type OrgMemberRole = 'OWNER' | 'MANAGER' | 'CONDUCTOR' | 'DRIVER';
export const ORG_MEMBER_ROLES: OrgMemberRole[] = ['OWNER', 'MANAGER', 'CONDUCTOR', 'DRIVER'];

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  regNumber: string;
  phone: string;
  address: string;
  active?: boolean;
  memberCount?: number;
  createdAt: string | null;
}

export interface OrgMember {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  orgRole: OrgMemberRole;
  active: boolean;
  joinedAt: string | null;
}

export interface CreateOrgPayload {
  name: string;
  type: OrgType;
  regNumber: string;
  phone: string;
  address: string;
}

export interface AddMemberPayload {
  userId: string;
  orgRole: OrgMemberRole;
}

export interface CreateOperatorPayload {
  phone: string;
  fullName: string;
  password: string;
  orgId: string;
  orgRole: OrgRole;
}

export interface OrganizationFilterParams {
  page?: number;
  size?: number;
}

export interface OrganizationPageResponse {
  content: Organization[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
