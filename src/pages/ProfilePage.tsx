import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon, Mail, Phone, MapPin, Building, Home, Briefcase,
  Calendar, Save, ArrowLeft, CheckCircle2, Leaf, Package, TrendingUp,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { ORGANIZATION_TYPES, ROLE_LABELS, type AccountType, type OrganizationType } from '@/types';
import { Spinner } from '@/components/ui/Spinner';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    bio: user?.bio || '',
    accountType: user?.accountType || 'individual',
    organizationName: user?.organizationName || '',
    organizationType: user?.organizationType || 'Restaurant',
    address: user?.address || '',
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    updateProfile({
      fullName: form.fullName,
      phone: form.phone,
      city: form.city,
      bio: form.bio,
      accountType: form.accountType as AccountType,
      organizationName: form.accountType === 'organization' ? form.organizationName : undefined,
      organizationType: form.accountType === 'organization' ? (form.organizationType as OrganizationType) : undefined,
      address: form.accountType === 'organization' ? form.address : undefined,
    });
    setSaving(false);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const initials = user.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const dashboardLink =
    user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'provider'
        ? '/provider/dashboard'
        : '/receiver/dashboard';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="section-padding py-8 flex-1">
        {/* Back link */}
        <Link to={dashboardLink} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {saved && (
          <div className="mb-6 flex items-center gap-2 p-4 rounded-xl bg-success-50 border border-success-200 text-success-700 animate-fade-in">
            <CheckCircle2 className="w-5 h-5" />
            Profile updated successfully!
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-lg">
                {initials}
              </div>
              <h2 className="text-xl font-bold text-gray-900">{user.fullName}</h2>
              <p className="text-sm text-gray-500 mb-3">{user.email}</p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Badge variant="brand">{ROLE_LABELS[user.role]}</Badge>
                <Badge variant={user.accountType === 'organization' ? 'accent' : 'earth'}>
                  {user.accountType === 'organization' ? 'Organization' : 'Individual'}
                </Badge>
              </div>

              {user.organizationName && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mb-2">
                  <Building className="w-4 h-4" /> {user.organizationName}
                </div>
              )}
              {user.organizationType && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mb-2">
                  <Briefcase className="w-4 h-4" /> {user.organizationType}
                </div>
              )}
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mb-2">
                <MapPin className="w-4 h-4" /> {user.city}
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" /> Joined {new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-3 gap-2">
                <div className="text-center">
                  <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mx-auto mb-1">
                    <Package className="w-5 h-5 text-brand-600" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">0</p>
                  <p className="text-xs text-gray-500">Resources</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center mx-auto mb-1">
                    <TrendingUp className="w-5 h-5 text-accent-600" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">0</p>
                  <p className="text-xs text-gray-500">Transactions</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 rounded-lg bg-earth-50 flex items-center justify-center mx-auto mb-1">
                    <Leaf className="w-5 h-5 text-earth-600" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">0</p>
                  <p className="text-xs text-gray-500">CO₂ Saved</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Edit form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                {!editing ? (
                  <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
                    <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
                      {saving ? <Spinner size={16} className="text-white" /> : <><Save className="w-4 h-4" /> Save</>}
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {/* Account type toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Account Type</label>
                  {editing ? (
                    <div className="grid grid-cols-2 gap-3">
                      {(['individual', 'organization'] as AccountType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => update('accountType', type)}
                          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                            form.accountType === type
                              ? 'border-brand-500 bg-brand-50 text-brand-700'
                              : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {type === 'individual' ? <UserIcon className="w-4 h-4" /> : <Building className="w-4 h-4" />}
                          {type === 'individual' ? 'Individual' : 'Organization'}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Badge variant={user.accountType === 'organization' ? 'accent' : 'earth'}>
                      {user.accountType === 'organization' ? 'Organization' : 'Individual'}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                    {editing ? (
                      <Input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} icon={<UserIcon className="w-4 h-4" />} />
                    ) : (
                      <div className="flex items-center gap-2 text-gray-700"><UserIcon className="w-4 h-4 text-gray-400" /> {user.fullName}</div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <div className="flex items-center gap-2 text-gray-700"><Mail className="w-4 h-4 text-gray-400" /> {user.email}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                    {editing ? (
                      <Input value={form.phone} onChange={(e) => update('phone', e.target.value)} icon={<Phone className="w-4 h-4" />} />
                    ) : (
                      <div className="flex items-center gap-2 text-gray-700"><Phone className="w-4 h-4 text-gray-400" /> {user.phone}</div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                    {editing ? (
                      <Input value={form.city} onChange={(e) => update('city', e.target.value)} icon={<MapPin className="w-4 h-4" />} />
                    ) : (
                      <div className="flex items-center gap-2 text-gray-700"><MapPin className="w-4 h-4 text-gray-400" /> {user.city}</div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
                  {editing ? (
                    <Textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={3} placeholder="Tell us about yourself..." />
                  ) : (
                    <p className="text-gray-700">{user.bio || 'No bio added yet.'}</p>
                  )}
                </div>

                {/* Organization fields */}
                {(editing ? form.accountType === 'organization' : user.accountType === 'organization') && (
                  <div className="pt-4 border-t border-gray-100 space-y-4">
                    <div className="flex items-center gap-2 text-brand-700 font-semibold text-sm">
                      <Building className="w-4 h-4" /> Organization Details
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Organization Name</label>
                        {editing ? (
                          <Input value={form.organizationName} onChange={(e) => update('organizationName', e.target.value)} icon={<Building className="w-4 h-4" />} />
                        ) : (
                          <div className="flex items-center gap-2 text-gray-700"><Building className="w-4 h-4 text-gray-400" /> {user.organizationName}</div>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Organization Type</label>
                        {editing ? (
                          <Select value={form.organizationType} onChange={(e) => update('organizationType', e.target.value)}>
                            {ORGANIZATION_TYPES.map((type) => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </Select>
                        ) : (
                          <div className="flex items-center gap-2 text-gray-700"><Briefcase className="w-4 h-4 text-gray-400" /> {user.organizationType}</div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                      {editing ? (
                        <Textarea value={form.address} onChange={(e) => update('address', e.target.value)} rows={2} icon={<Home className="w-4 h-4" />} />
                      ) : (
                        <div className="flex items-start gap-2 text-gray-700"><Home className="w-4 h-4 text-gray-400 mt-0.5" /> {user.address}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Danger zone */}
            <Card className="p-6 mt-6 border-error-100">
              <h3 className="text-lg font-semibold text-error-700 mb-2">Account Actions</h3>
              <p className="text-sm text-gray-600 mb-4">Sign out of your account or navigate to your dashboard.</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button to={dashboardLink} variant="outline" size="sm">Go to Dashboard</Button>
                <Button onClick={handleLogout} variant="ghost" size="sm" className="text-error-600 hover:bg-error-50">
                  Sign Out
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
