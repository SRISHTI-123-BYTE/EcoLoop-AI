import type { CreateResourceListingData } from '@/types';

export function validateResourceListing(data: CreateResourceListingData): Partial<Record<keyof CreateResourceListingData, string>> {
  const errors: Partial<Record<keyof CreateResourceListingData, string>> = {};
  if (data.title.trim().length < 3) errors.title = 'Resource name must be at least 3 characters';
  if (!data.description.trim()) errors.description = 'Add a short description';
  if (!Number.isFinite(data.quantity) || data.quantity <= 0) errors.quantity = 'Quantity must be greater than zero';
  if (!data.unit.trim()) errors.unit = 'Select a unit';
  if (!data.availableFrom) errors.availableFrom = 'Select when the resource is available';
  if (!data.pickupAddress.trim()) errors.pickupAddress = 'Pickup address is required';
  if (!data.city.trim()) errors.city = 'City is required';
  if (data.availableUntil && data.availableUntil < data.availableFrom) errors.availableUntil = 'End time must be after start time';
  return errors;
}