export type UserRole = 'provider' | 'receiver' | 'admin';

export type AccountType = 'individual' | 'organization';

export type OrganizationType =
  | 'Restaurant'
  | 'College'
  | 'Company'
  | 'Recycler'
  | 'NGO'
  | 'Composting Center'
  | 'Waste Collector'
  | 'Manufacturing Unit';

export const ORGANIZATION_TYPES: OrganizationType[] = [
  'Restaurant',
  'College',
  'Company',
  'Recycler',
  'NGO',
  'Composting Center',
  'Waste Collector',
  'Manufacturing Unit',
];

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  accountType: AccountType;
  role: UserRole;
  organizationName?: string;
  organizationType?: OrganizationType;
  address?: string;
  avatarUrl?: string;
  joinedAt: string;
  bio?: string;
}

export interface RegistrationData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  accountType: AccountType;
  role: UserRole;
  organizationName?: string;
  organizationType?: OrganizationType;
  address?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  provider: 'Provider',
  receiver: 'Receiver',
  admin: 'Admin',
};
