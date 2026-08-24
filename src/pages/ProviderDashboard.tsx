import {
  Package, TrendingUp, Leaf, Truck, Plus,
  Clock, MapPin, AlertCircle, Search,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { deleteResourceListing, getProviderRequests, getProviderResourceListings, updateResourceRequest, updateResourceStatus } from '@/firebase/resources';
import type { ResourceListing, ResourceRequest } from '@/types';
import { filterResourceListings } from '@/utils/resourceFiltering';

const stats = [
  { label: 'Active Listings', value: '12', change: '+3', icon: <Package className="w-5 h-5" />, color: 'brand' },
  { label: 'Resources Shared', value: '248', change: '+18', icon: <TrendingUp className="w-5 h-5" />, color: 'accent' },
  { label: 'CO₂ Saved (kg)', value: '1,420', change: '+120', icon: <Leaf className="w-5 h-5" />, color: 'earth' },
  { label: 'Pending Pickups', value: '4', change: '2 today', icon: <Truck className="w-5 h-5" />, color: 'warning' },
];

const statusVariant: Record<string, 'success' | 'warning' | 'brand' | 'neutral'> = {
  available: 'success',
  pending: 'warning',
  claimed: 'brand',
  completed: 'neutral',
  cancelled: 'neutral',
};

function postedLabel(listing: ResourceListing): string {
  const created = listing.createdAt as unknown as { toDate?: () => Date } | string;
  const date = typeof created === 'string' ? new Date(created) : created?.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : 'Just now';
}

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<ResourceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [requests, setRequests] = useState<ResourceRequest[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState('all');
  const search = searchParams.get('search') || '';

  useEffect(() => {
    if (!user) return;
    getProviderResourceListings(user.id)
      .then(setListings)
      .catch(() => setLoadError('Unable to load your listings right now.'))
      .finally(() => setLoading(false));
    getProviderRequests(user.id).then(setRequests).catch(() => setActionError('Unable to load resource requests.'));
  }, [user]);

  const filteredListings = useMemo(() => filterResourceListings(listings, search, category), [listings, search, category]);

  const changeStatus = async (listing: ResourceListing, status: ResourceListing['status']) => {
    setActionError('');
    try {
      await updateResourceStatus(listing.id, status);
      setListings((current) => current.map((item) => item.id === listing.id ? { ...item, status } : item));
    } catch {
      setActionError('Unable to update this resource.');
    }
  };

  const removeListing = async (listing: ResourceListing) => {
    if (!window.confirm(`Delete ${listing.title}?`)) return;
    setActionError('');
    try {
      await deleteResourceListing(listing.id);
      setListings((current) => current.filter((item) => item.id !== listing.id));
    } catch {
      setActionError('Unable to delete this resource.');
    }
  };

  const reviewRequest = async (request: ResourceRequest, status: ResourceRequest['status']) => {
    try {
      await updateResourceRequest(request.id, status, request.resourceId);
      setRequests((current) => current.map((item) => item.id === request.id ? { ...item, status } : item));
      if (status === 'approved') setListings((current) => current.map((item) => item.id === request.resourceId ? { ...item, status: 'claimed' } : item));
    } catch {
      setActionError('Unable to update this request.');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
          Welcome back, {user?.fullName.split(' ')[0]}!
        </h1>
        <p className="text-gray-600 mt-1">Manage your surplus resources and track your sustainability impact.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label} hover className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-100 flex items-center justify-center text-${stat.color}-600`}>
                {stat.icon}
              </div>
              <span className="text-xs font-medium text-gray-500">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Listings table */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Recent Listings</h2>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input type="search" aria-label="Search listings" placeholder="Search listings..." value={search} onChange={(event) => {
                    const nextParams = new URLSearchParams(searchParams);
                    if (event.target.value) nextParams.set('search', event.target.value);
                    else nextParams.delete('search');
                    setSearchParams(nextParams, { replace: true });
                  }} className="bg-transparent text-sm outline-none w-32 sm:w-44" />
                </div>
                <select aria-label="Filter listings by category" value={category} onChange={(event) => setCategory(event.target.value)} className="input-field text-sm py-2">
                  <option value="all">All categories</option>
                  {Array.from(new Set(listings.map((listing) => listing.category))).map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <Button to="/provider/resources/new" variant="primary" size="sm">
                  <Plus className="w-4 h-4" /> New Listing
                </Button>
              </div>
            </div>
            {(loadError || actionError) && <div className="mb-4 flex items-center gap-2 text-sm text-error-700"><AlertCircle className="w-4 h-4" />{loadError || actionError}</div>}
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Resource</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Quantity</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Receiver</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Posted</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-500">Loading your listings...</td></tr> : filteredListings.length === 0 ? <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-500">{listings.length === 0 ? 'No resources listed yet.' : 'No listings match your search.'}</td></tr> : filteredListings.map((listing) => (
                    <tr key={listing.id} className="border-b border-gray-50 hover:bg-brand-50/30 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-gray-900 text-sm">{listing.title}</div>
                        <div className="text-xs text-gray-500">{listing.category}</div>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{listing.quantity} {listing.unit}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={statusVariant[listing.status]}>{listing.status}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-600">—</td>
                      <td className="py-3 text-sm text-gray-500">{postedLabel(listing)}</td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Button to={`/provider/resources/${listing.id}/edit`} variant="ghost" size="sm">Edit</Button>
                        <Button to={`/provider/resources/${listing.id}/analyze`} variant="ghost" size="sm"><Sparkles className="w-4 h-4" /> Analyze</Button>
                        {listing.status === 'available' && <Button variant="ghost" size="sm" onClick={() => changeStatus(listing, 'cancelled')}>Cancel</Button>}
                        <Button variant="ghost" size="sm" onClick={() => removeListing(listing)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-6">
          {/* Impact card */}
          <Card className="p-6 bg-gradient-to-br from-brand-600 to-accent-600 text-white">
            <Leaf className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Your Impact</h3>
            <p className="text-brand-100 text-sm mb-4">Resources you've shared have saved:</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-brand-100 text-sm">CO₂ Emissions</span>
                <span className="text-xl font-bold">1,420 kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-100 text-sm">Landfill Waste</span>
                <span className="text-xl font-bold">2,860 kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-100 text-sm">Water Saved</span>
                <span className="text-xl font-bold">8,200 L</span>
              </div>
            </div>
          </Card>

          {/* Pending pickups */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-warning-600" />
              <h3 className="text-lg font-semibold text-gray-900">Pending Pickups</h3>
            </div>
            <div className="space-y-3">
              {[
                { item: 'Organic Food Waste', time: 'Today, 2:00 PM', location: 'Downtown SF' },
                { item: 'Cardboard Packaging', time: 'Tomorrow, 10:00 AM', location: 'Industrial Park' },
              ].map((pickup) => (
                <div key={pickup.item} className="flex items-start gap-3 p-3 rounded-xl bg-warning-50 border border-warning-100">
                  <Truck className="w-5 h-5 text-warning-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{pickup.item}</p>
                    <p className="text-xs text-gray-600">{pickup.time}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <MapPin className="w-3 h-3" /> {pickup.location}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick actions */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Button to="/provider/resources/new" variant="outline" size="sm" className="w-full justify-start">
                <Plus className="w-4 h-4" /> List New Resource
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Package className="w-4 h-4" /> View All Listings
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <TrendingUp className="w-4 h-4" /> View Analytics
              </Button>
            </div>
          </Card>
        </div>
      </div>
      <Card className="p-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Incoming Requests</h2>
        {requests.length === 0 ? <p className="text-sm text-gray-500">No resource requests yet.</p> : <div className="space-y-3">{requests.map((request) => <div key={request.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-gray-100"><div><p className="text-sm font-medium text-gray-900">{request.receiverName}</p><p className="text-xs text-gray-500">{request.message || 'No message provided'}</p></div><div className="flex items-center gap-2"><Badge variant={request.status === 'approved' ? 'success' : request.status === 'rejected' ? 'neutral' : 'warning'}>{request.status}</Badge>{request.status === 'pending' && <><Button variant="secondary" size="sm" onClick={() => reviewRequest(request, 'approved')}>Approve</Button><Button variant="ghost" size="sm" onClick={() => reviewRequest(request, 'rejected')}>Reject</Button></>}</div></div>)}</div>}
      </Card>
    </DashboardLayout>
  );
}
