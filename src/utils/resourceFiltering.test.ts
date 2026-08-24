import { describe, expect, it } from 'vitest';
import { filterResourceListings } from './resourceFiltering';
import type { ResourceListing } from '@/types';

const listings: ResourceListing[] = [
  { id: '1', providerId: 'p1', providerName: 'Green Bistro', title: 'Cardboard boxes', category: 'Paper', description: 'Clean and dry', quantity: 10, unit: 'boxes', condition: 'good', availableFrom: '', pickupAddress: 'Main Street', city: 'Vellore', status: 'available', createdAt: '', updatedAt: '' },
  { id: '2', providerId: 'p2', providerName: 'Plastic Works', title: 'Plastic bottles', category: 'Plastic', description: 'Sorted bottles', quantity: 20, unit: 'kg', condition: 'usable', availableFrom: '', pickupAddress: 'Lake Road', city: 'Chennai', status: 'claimed', createdAt: '', updatedAt: '' },
];

describe('filterResourceListings', () => {
  it('matches searchable listing fields case-insensitively', () => {
    expect(filterResourceListings(listings, 'vellore', 'all').map((listing) => listing.id)).toEqual(['1']);
  });

  it('combines search and category filters', () => {
    expect(filterResourceListings(listings, 'bottles', 'Paper')).toEqual([]);
    expect(filterResourceListings(listings, 'bottles', 'Plastic').map((listing) => listing.id)).toEqual(['2']);
  });
});