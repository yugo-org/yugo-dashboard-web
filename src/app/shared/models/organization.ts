export type OrgType = 'BUS_COMPANY';
export const ORG_TYPES = ['BUS_COMPANY'] as const;

export type OrgRole = 'ORG_OWNER' | 'ORG_MANAGER' | 'CONDUCTOR' | 'DRIVER';
export const ORG_ROLES: OrgRole[] = ['ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'];

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  regNumber: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface OrgMember {
  userId: string;
  phone: string;
  fullName: string;
  orgRole: OrgRole;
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
  orgRole: OrgRole;
}

export interface CreateOperatorPayload {
  phone: string;
  fullName: string;
  password: string;
  orgId: string;
  orgRole: OrgRole;
}
