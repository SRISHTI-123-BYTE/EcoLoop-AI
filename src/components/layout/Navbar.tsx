import { Link, useNavigate } from 'react-router-dom';
import { Recycle, Menu, X, LogOut, LayoutDashboard, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { ROLE_LABELS } from '@/types';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const dashboardLink = user
    ? user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'provider'
        ? '/provider/dashboard'
        : '/receiver/dashboard'
    : '/login';

  return (
    <header className="sticky top-0 z-50 glass shadow-sm">
      <nav className="section-padding h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" onClick={() => setMobileOpen(false)}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:scale-110 transition-transform">
            <Recycle className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-gray-900">
            EcoLoop<span className="text-brand-600"> AI</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <a href="/#features" className="btn-ghost">Features</a>
          <a href="/#how-it-works" className="btn-ghost">How It Works</a>
          <a href="/#impact" className="btn-ghost">Impact</a>
          <a href="/#about" className="btn-ghost">About</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <Badge variant="brand">{ROLE_LABELS[user.role]}</Badge>
              <Link to="/profile" className="btn-ghost">
                <UserIcon className="w-4 h-4" />
                {user.fullName.split(' ')[0]}
              </Link>
              <Button to={dashboardLink} variant="secondary" size="sm">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Button>
              <button
                onClick={handleLogout}
                className="btn-ghost text-error-600 hover:bg-error-50"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">Login</Button>
              <Button to="/register" variant="primary" size="sm">Get Started</Button>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-brand-50 text-gray-700"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/40 glass animate-fade-in">
          <div className="section-padding py-4 flex flex-col gap-2">
            <a href="/#features" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>Features</a>
            <a href="/#how-it-works" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>How It Works</a>
            <a href="/#impact" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>Impact</a>
            <a href="/#about" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>About</a>
            <div className="h-px bg-gray-200 my-2" />
            {isAuthenticated && user ? (
              <>
                <Link to="/profile" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>
                  <UserIcon className="w-4 h-4" /> Profile
                </Link>
                <Link to={dashboardLink} className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button onClick={handleLogout} className="btn-ghost justify-start text-error-600">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="btn-primary" onClick={() => setMobileOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
