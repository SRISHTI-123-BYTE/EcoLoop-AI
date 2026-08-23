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

export type ResourceCategory = 'Food' | 'Plastic' | 'Paper' | 'Metal' | 'Glass' | 'Textile' | 'Wood' | 'Electronic' | 'Other';
export type ResourceCondition = 'new' | 'good' | 'usable' | 'damaged';
export type ResourceStatus = 'available' | 'pending' | 'claimed' | 'completed' | 'cancelled';

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Food', 'Plastic', 'Paper', 'Metal', 'Glass', 'Textile', 'Wood', 'Electronic', 'Other',
];

export interface ResourceListing {
  id: string;
  providerId: string;
  providerName: string;
  title: string;
  category: ResourceCategory;
  description: string;
  quantity: number;
  unit: string;
  condition: ResourceCondition;
  availableFrom: string;
  availableUntil?: string;
  pickupAddress: string;
  city: string;
  status: ResourceStatus;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
}

export interface CreateResourceListingData {
  title: string;
  category: ResourceCategory;
  description: string;
  quantity: number;
  unit: string;
  condition: ResourceCondition;
  availableFrom: string;
  availableUntil?: string;
  pickupAddress: string;
  city: string;
  imageFile?: File;
}

export interface ResourceRequest {
  id: string;
  resourceId: string;
  receiverId: string;
  receiverName: string;
  providerId: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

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
