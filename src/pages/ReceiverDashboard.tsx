import { Package, Search, Leaf, Truck, Heart, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { getAvailableResourceListings } from '@/firebase/resources';
import { getReceiverRequests } from '@/firebase/resources';
import type { ResourceListing, ResourceRequest } from '@/types';
import { filterResourceListings } from '@/utils/resourceFiltering';

const stats = [
  { label: 'Resources Received', value: '186', icon: <Package className="w-5 h-5" />, color: 'brand' },
  { label: 'CO₂ Avoided (kg)', value: '980', icon: <Leaf className="w-5 h-5" />, color: 'accent' },
  { label: 'Active Requests', value: '5', icon: <Heart className="w-5 h-5" />, color: 'earth' },
  { label: 'Upcoming Deliveries', value: '3', icon: <Truck className="w-5 h-5" />, color: 'warning' },
];

const statusVariant: Record<string, 'success' | 'warning' | 'brand'> = {
  approved: 'success',
  pending: 'warning',
  claimed: 'brand',
};

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const [resources, setResources] = useState<ResourceListing[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState('all');
  const search = searchParams.get('search') || '';
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [myRequests, setMyRequests] = useState<ResourceRequest[]>([]);

  useEffect(() => {
    getAvailableResourceListings().then(setResources).catch(() => setLoadError('Unable to load available resources right now.')).finally(() => setLoading(false));
    if (user) getReceiverRequests(user.id).then(setMyRequests);
  }, [user]);

  const filteredResources = useMemo(() => filterResourceListings(resources, search, category), [resources, search, category]);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
          Welcome back, {user?.fullName.split(' ')[0]}!
        </h1>
        <p className="text-gray-600 mt-1">Browse available resources and manage your requests.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label} hover className="p-5">
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-100 flex items-center justify-center text-${stat.color}-600 mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Available resources */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Available Resources</h2>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Search..." value={search} onChange={(event) => {
                    const nextParams = new URLSearchParams(searchParams);
                    if (event.target.value) nextParams.set('search', event.target.value);
                    else nextParams.delete('search');
                    setSearchParams(nextParams, { replace: true });
                  }} className="bg-transparent text-sm outline-none w-32 sm:w-48" />
                </div>
                <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} className="input-field text-sm py-2">
                  <option value="all">All categories</option>
                  {Array.from(new Set(resources.map((resource) => resource.category))).map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading ? <p className="col-span-2 py-8 text-center text-sm text-gray-500">Loading available resources...</p> : loadError ? <p className="col-span-2 py-8 text-center text-sm text-error-700">{loadError}</p> : filteredResources.length === 0 ? <p className="col-span-2 py-8 text-center text-sm text-gray-500">No available resources match your search.</p> : filteredResources.map((resource) => (
                <div key={resource.id} className="p-4 rounded-xl border border-gray-100 hover:border-brand-200 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{resource.title}</h3>
                      <p className="text-xs text-gray-500">{resource.providerName}</p>
                    </div>
                    <Badge variant="brand">{resource.category}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
                    <span className="font-medium">{resource.quantity} {resource.unit}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {resource.city}</span>
                    <Badge variant="neutral">{resource.condition}</Badge>
                  </div>
                  <Button to={`/receiver/resources/${resource.id}`} variant="secondary" size="sm" className="w-full">
                    Request Resource <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-6">
          {/* My requests */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">My Requests</h3>
            <div className="space-y-3">
              {myRequests.length === 0 ? <p className="text-sm text-gray-500">No requests yet.</p> : myRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Resource request</p>
                    <p className="text-xs text-gray-500">{req.message || 'No message'} </p>
                  </div>
                  <Badge variant={statusVariant[req.status]}>{req.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Impact card */}
          <Card className="p-6 bg-gradient-to-br from-accent-600 to-brand-600 text-white">
            <Leaf className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Your Impact</h3>
            <p className="text-accent-100 text-sm mb-4">By recovering resources, you've avoided:</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-accent-100 text-sm">CO₂ Emissions</span>
                <span className="text-xl font-bold">980 kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-accent-100 text-sm">Cost Saved</span>
                <span className="text-xl font-bold">$3,200</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-accent-100 text-sm">Resources Reused</span>
                <span className="text-xl font-bold">186</span>
              </div>
            </div>
          </Card>

          {/* Upcoming deliveries */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-warning-600" />
              <h3 className="text-lg font-semibold text-gray-900">Upcoming Deliveries</h3>
            </div>
            <div className="space-y-3">
              {[
                { item: 'Organic Food Waste', time: 'Today, 3:00 PM', from: 'Green Bistro' },
                { item: 'Cardboard Boxes', time: 'Tomorrow, 11:00 AM', from: 'TechStore Co.' },
              ].map((delivery) => (
                <div key={delivery.item} className="flex items-start gap-3 p-3 rounded-xl bg-brand-50 border border-brand-100">
                  <Clock className="w-5 h-5 text-brand-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{delivery.item}</p>
                    <p className="text-xs text-gray-600">{delivery.time}</p>
                    <p className="text-xs text-gray-500 mt-0.5">From: {delivery.from}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
