import type { ResourceListing } from '@/types';

export function filterResourceListings(listings: ResourceListing[], search: string, category: string): ResourceListing[] {
  const query = search.trim().toLowerCase();
  return listings.filter((listing) => {
    const matchesSearch = !query || `${listing.title} ${listing.description} ${listing.city} ${listing.providerName} ${listing.category} ${listing.status}`.toLowerCase().includes(query);
    return matchesSearch && (category === 'all' || listing.category === category);
  });
}
