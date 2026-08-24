import { type ReactNode, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Recycle, Menu, X, LogOut, User as UserIcon, Bell, Search,
  LayoutDashboard, Package, Users, BarChart3, Settings, ClipboardList, Truck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Badge from '@/components/ui/Badge';
import { ROLE_LABELS, type UserRole } from '@/types';

interface NavItem {
  label: string;
  icon: ReactNode;
  to: string;
}

const navItemsByRole: Record<UserRole, NavItem[]> = {
  provider: [
    { label: 'Overview', icon: <LayoutDashboard className="w-5 h-5" />, to: '/provider/dashboard' },
    { label: 'My Resources', icon: <Package className="w-5 h-5" />, to: '/provider/dashboard' },
    { label: 'Transactions', icon: <ClipboardList className="w-5 h-5" />, to: '/provider/dashboard' },
    { label: 'Pickups', icon: <Truck className="w-5 h-5" />, to: '/provider/dashboard' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, to: '/provider/dashboard' },
  ],
  receiver: [
    { label: 'Overview', icon: <LayoutDashboard className="w-5 h-5" />, to: '/receiver/dashboard' },
    { label: 'Browse Resources', icon: <Package className="w-5 h-5" />, to: '/receiver/dashboard' },
    { label: 'My Requests', icon: <ClipboardList className="w-5 h-5" />, to: '/receiver/dashboard' },
    { label: 'Deliveries', icon: <Truck className="w-5 h-5" />, to: '/receiver/dashboard' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, to: '/receiver/dashboard' },
  ],
  admin: [
    { label: 'Overview', icon: <LayoutDashboard className="w-5 h-5" />, to: '/admin/dashboard' },
    { label: 'Users', icon: <Users className="w-5 h-5" />, to: '/admin/dashboard' },
    { label: 'Transactions', icon: <ClipboardList className="w-5 h-5" />, to: '/admin/dashboard' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, to: '/admin/dashboard' },
    { label: 'Settings', icon: <Settings className="w-5 h-5" />, to: '/admin/dashboard' },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  if (!user) {
    navigate('/login');
    return null;
  }

  const navItems = navItemsByRole[user.role];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = user.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-accent-50">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-brand-950 text-brand-100 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-brand-800">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center">
              <Recycle className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-white">EcoLoop<span className="text-brand-400"> AI</span></span>
          </Link>
          <button
            className="lg:hidden text-brand-300 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="px-3 py-4 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-brand-800 text-white shadow-lg'
                    : 'text-brand-200 hover:bg-brand-900 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-brand-800">
          <Link
            to="/profile"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-brand-200 hover:bg-brand-900 hover:text-white transition-all"
          >
            <UserIcon className="w-5 h-5" />
            Profile Settings
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-error-300 hover:bg-error-500/20 transition-all mt-1"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 glass border-b border-white/40 h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-brand-50 text-gray-700"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-white/60 rounded-xl px-3 py-2 border border-gray-200">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchParams.get('search') || ''}
                onChange={(event) => {
                  const nextParams = new URLSearchParams(searchParams);
                  if (event.target.value) nextParams.set('search', event.target.value);
                  else nextParams.delete('search');
                  setSearchParams(nextParams, { replace: true });
                }}
                className="bg-transparent text-sm outline-none w-40 lg:w-64"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-brand-50 text-gray-600">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 rounded-full" />
            </button>
            <Badge variant="brand">{ROLE_LABELS[user.role]}</Badge>
            <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold hover:scale-110 transition-transform">
              {initials}
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl">{children}</main>
      </div>
    </div>
  );
}
