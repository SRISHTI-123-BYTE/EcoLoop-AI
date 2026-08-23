import {
  Package, TrendingUp, Leaf, Truck, Plus,
  Clock, MapPin,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const stats = [
  { label: 'Active Listings', value: '12', change: '+3', icon: <Package className="w-5 h-5" />, color: 'brand' },
  { label: 'Resources Shared', value: '248', change: '+18', icon: <TrendingUp className="w-5 h-5" />, color: 'accent' },
  { label: 'CO₂ Saved (kg)', value: '1,420', change: '+120', icon: <Leaf className="w-5 h-5" />, color: 'earth' },
  { label: 'Pending Pickups', value: '4', change: '2 today', icon: <Truck className="w-5 h-5" />, color: 'warning' },
];

const listings = [
  { name: 'Organic Food Waste', type: 'Food', quantity: '50 kg', status: 'available', receiver: null, posted: '2h ago' },
  { name: 'Cardboard Packaging', type: 'Packaging', quantity: '120 kg', status: 'pending', receiver: 'Green Foods Inc.', posted: '5h ago' },
  { name: 'Wooden Pallets', type: 'Wood', quantity: '30 units', status: 'claimed', receiver: 'EcoRecycle Co.', posted: '1d ago' },
  { name: 'Plastic Containers', type: 'Plastic', quantity: '200 units', status: 'available', receiver: null, posted: '2d ago' },
  { name: 'Cooking Oil', type: 'Oil', quantity: '25 L', status: 'completed', receiver: 'BioFuel Labs', posted: '3d ago' },
];

const statusVariant: Record<string, 'success' | 'warning' | 'brand' | 'neutral'> = {
  available: 'success',
  pending: 'warning',
  claimed: 'brand',
  completed: 'neutral',
};

export default function ProviderDashboard() {
  const { user } = useAuth();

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
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Recent Listings</h2>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4" /> New Listing
              </Button>
            </div>
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Resource</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Quantity</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Receiver</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Posted</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing.name} className="border-b border-gray-50 hover:bg-brand-50/30 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-gray-900 text-sm">{listing.name}</div>
                        <div className="text-xs text-gray-500">{listing.type}</div>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{listing.quantity}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={statusVariant[listing.status]}>{listing.status}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-600">{listing.receiver || '—'}</td>
                      <td className="py-3 text-sm text-gray-500">{listing.posted}</td>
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
              <Button variant="outline" size="sm" className="w-full justify-start">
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
    </DashboardLayout>
  );
}
