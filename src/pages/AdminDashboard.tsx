import {
  Users, Package, TrendingUp, Leaf, BarChart3, Shield,
  CheckCircle2, AlertCircle, MoreHorizontal, Building, User as UserIcon,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const stats = [
  { label: 'Total Users', value: '5,247', change: '+124 this week', icon: <Users className="w-5 h-5" />, color: 'brand' },
  { label: 'Active Listings', value: '1,832', change: '+86 today', icon: <Package className="w-5 h-5" />, color: 'accent' },
  { label: 'Transactions', value: '12,406', change: '+342 this week', icon: <TrendingUp className="w-5 h-5" />, color: 'earth' },
  { label: 'CO₂ Saved (tons)', value: '180K', change: '+2.4K this month', icon: <Leaf className="w-5 h-5" />, color: 'warning' },
];

const recentUsers = [
  { name: 'Green Bistro', email: 'contact@greenbistro.com', role: 'provider', orgType: 'Restaurant', status: 'active', joined: '2h ago' },
  { name: 'EcoRecycle Co.', email: 'admin@ecorecycle.com', role: 'receiver', orgType: 'Recycler', status: 'active', joined: '5h ago' },
  { name: 'Jane Smith', email: 'jane@email.com', role: 'provider', orgType: null, status: 'pending', joined: '8h ago' },
  { name: 'City College', email: 'facilities@citycollege.edu', role: 'receiver', orgType: 'College', status: 'active', joined: '1d ago' },
  { name: 'BioFuel Labs', email: 'ops@biofuel.com', role: 'receiver', orgType: 'Company', status: 'suspended', joined: '2d ago' },
  { name: 'Green Foods Inc.', email: 'hello@greenfoods.com', role: 'provider', orgType: 'Company', status: 'active', joined: '3d ago' },
];

const roleVariant: Record<string, 'brand' | 'accent' | 'error'> = {
  provider: 'brand',
  receiver: 'accent',
  admin: 'error',
};

const statusVariant: Record<string, 'success' | 'warning' | 'error'> = {
  active: 'success',
  pending: 'warning',
  suspended: 'error',
};

const platformMetrics = [
  { label: 'Match Success Rate', value: '98%', color: 'bg-brand-500', width: '98%' },
  { label: 'User Verification Rate', value: '87%', color: 'bg-accent-500', width: '87%' },
  { label: 'Transaction Completion', value: '94%', color: 'bg-earth-500', width: '94%' },
  { label: 'Pickup On-Time Rate', value: '91%', color: 'bg-warning-500', width: '91%' },
];

export default function AdminDashboard() {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-6 h-6 text-brand-600" />
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
        <p className="text-gray-600">Platform overview and user management for EcoLoop AI.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label} hover className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-100 flex items-center justify-center text-${stat.color}-600`}>
                {stat.icon}
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-xs text-brand-600 font-medium mt-1">{stat.change}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User management */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
              <Badge variant="neutral">{recentUsers.length} new</Badge>
            </div>
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Name</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Role</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Org Type</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3 pr-4">Joined</th>
                    <th className="pb-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u.email} className="border-b border-gray-50 hover:bg-brand-50/30 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.orgType ? <Building className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{u.name}</div>
                            <div className="text-xs text-gray-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4"><Badge variant={roleVariant[u.role]}>{u.role}</Badge></td>
                      <td className="py-3 pr-4 text-sm text-gray-600">{u.orgType || '—'}</td>
                      <td className="py-3 pr-4"><Badge variant={statusVariant[u.status]}>{u.status}</Badge></td>
                      <td className="py-3 pr-4 text-sm text-gray-500">{u.joined}</td>
                      <td className="py-3">
                        <button className="p-1 rounded-lg hover:bg-gray-100 text-gray-400">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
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
          {/* Platform metrics */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 className="w-5 h-5 text-brand-600" />
              <h3 className="text-lg font-semibold text-gray-900">Platform Health</h3>
            </div>
            <div className="space-y-4">
              {platformMetrics.map((metric) => (
                <div key={metric.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-gray-600">{metric.label}</span>
                    <span className="text-sm font-semibold text-gray-900">{metric.value}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className={`h-full rounded-full ${metric.color} transition-all duration-500`} style={{ width: metric.width }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Total impact */}
          <Card className="p-6 bg-gradient-to-br from-brand-700 to-accent-700 text-white">
            <Leaf className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-1">Platform Impact</h3>
            <p className="text-brand-100 text-sm mb-4">Total resources recovered across all users:</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xl font-bold">2.4M</p>
                <p className="text-xs text-brand-200">Tons Recovered</p>
              </div>
              <div>
                <p className="text-2xl font-bold">180K</p>
                <p className="text-xs text-brand-200">Tons CO₂ Saved</p>
              </div>
              <div>
                <p className="text-2xl font-bold">12.4K</p>
                <p className="text-xs text-brand-200">Transactions</p>
              </div>
              <div>
                <p className="text-2xl font-bold">5.2K</p>
                <p className="text-xs text-brand-200">Organizations</p>
              </div>
            </div>
          </Card>

          {/* System alerts */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-warning-50 border border-warning-100">
                <AlertCircle className="w-5 h-5 text-warning-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">3 pending verifications</p>
                  <p className="text-xs text-gray-600">Review new organization accounts</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-error-50 border border-error-100">
                <AlertCircle className="w-5 h-5 text-error-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">1 account suspended</p>
                  <p className="text-xs text-gray-600">BioFuel Labs — policy violation</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-success-50 border border-success-100">
                <CheckCircle2 className="w-5 h-5 text-success-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">System healthy</p>
                  <p className="text-xs text-gray-600">All services operational</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
