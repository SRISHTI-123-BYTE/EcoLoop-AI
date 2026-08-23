import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, User, Phone, MapPin,
  Building, Home, Briefcase,
} from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Input, Select, Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Spinner';
import { ORGANIZATION_TYPES, type AccountType, type OrganizationType, type UserRole } from '@/types';
import { isValidEmail, validateFullName, validateRegistrationPassword } from '@/utils/validation';

interface FormState {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  city: string;
  accountType: AccountType;
  role: UserRole;
  organizationName: string;
  organizationType: OrganizationType;
  address: string;
}

const initialState: FormState = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  city: '',
  accountType: 'individual',
  role: 'provider',
  organizationName: '',
  organizationType: 'Restaurant',
  address: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    const fullNameError = validateFullName(form.fullName);
    if (fullNameError) e.fullName = fullNameError;
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Invalid email format';
    const passwordError = validateRegistrationPassword(form.password);
    if (passwordError) e.password = passwordError;
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (form.accountType === 'organization') {
      if (!form.organizationName.trim()) e.organizationName = 'Organization name is required';
      if (!form.address.trim()) e.address = 'Address is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setLoading(true);
    const result = await register({
      fullName: form.fullName,
      email: form.email,
      password: form.password,
      phone: form.phone,
      city: form.city,
      accountType: form.accountType,
      role: form.role,
      organizationName: form.accountType === 'organization' ? form.organizationName : undefined,
      organizationType: form.accountType === 'organization' ? form.organizationType : undefined,
      address: form.accountType === 'organization' ? form.address : undefined,
    });
    setLoading(false);
    if (result.success) {
      navigate('/login', { state: { message: 'Account created. Check your email to verify your account before signing in.' } });
    } else {
      setSubmitError(result.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthLayout
      title="Create Your Account"
      subtitle="Join EcoLoop AI and become part of the circular resource recovery movement."
      sideContent={
        <div className="text-white">
          <Briefcase className="w-12 h-12 text-earth-300 mb-6 animate-float" />
          <h2 className="text-3xl font-display font-bold mb-4">Start Closing the Loop</h2>
          <p className="text-brand-100 text-lg leading-relaxed max-w-md">
            Whether you're a restaurant with surplus food, a recycler processing materials, or an NGO
            serving communities — EcoLoop AI connects you with the right partners.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {ORGANIZATION_TYPES.slice(0, 6).map((type) => (
              <div key={type} className="flex items-center gap-2 text-sm text-brand-100">
                <div className="w-1.5 h-1.5 rounded-full bg-earth-300" />
                {type}
              </div>
            ))}
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {submitError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-error-50 border border-error-200 text-error-700 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {submitError}
          </div>
        )}

        {/* Account type toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Account Type</label>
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
                {type === 'individual' ? <User className="w-4 h-4" /> : <Building className="w-4 h-4" />}
                {type === 'individual' ? 'Individual' : 'Organization'}
              </button>
            ))}
          </div>
        </div>

        {/* Role */}
        <Select
          label="Role"
          value={form.role}
          onChange={(e) => update('role', e.target.value)}
        >
          <option value="provider">Provider — I have surplus resources to share</option>
          <option value="receiver">Receiver — I want to receive resources</option>
        </Select>

        <Input
          label="Full Name"
          placeholder="Jane Doe"
          icon={<User className="w-4 h-4" />}
          value={form.fullName}
          onChange={(e) => update('fullName', e.target.value)}
          error={errors.fullName}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          icon={<Mail className="w-4 h-4" />}
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          error={errors.email}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            error={errors.password}
          />
          <div>
            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              icon={<Lock className="w-4 h-4" />}
              value={form.confirmPassword}
              onChange={(e) => update('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="mt-2 text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPassword ? 'Hide' : 'Show'} passwords
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            icon={<Phone className="w-4 h-4" />}
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            error={errors.phone}
          />
          <Input
            label="City"
            placeholder="San Francisco"
            icon={<MapPin className="w-4 h-4" />}
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
            error={errors.city}
          />
        </div>

        {/* Organization fields */}
        {form.accountType === 'organization' && (
          <Card className="p-5 space-y-4 bg-brand-50/50 border-brand-100">
            <div className="flex items-center gap-2 text-brand-700 font-semibold text-sm">
              <Building className="w-4 h-4" />
              Organization Details
            </div>
            <Input
              label="Organization Name"
              placeholder="Green Foods Inc."
              icon={<Building className="w-4 h-4" />}
              value={form.organizationName}
              onChange={(e) => update('organizationName', e.target.value)}
              error={errors.organizationName}
            />
            <Select
              label="Organization Type"
              value={form.organizationType}
              onChange={(e) => update('organizationType', e.target.value)}
            >
              {ORGANIZATION_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
            <Textarea
              label="Address"
              placeholder="123 Green Way, San Francisco, CA 94101"
              rows={2}
              icon={<Home className="w-4 h-4" />}
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              error={errors.address}
            />
          </Card>
        )}

        <label className="flex items-start gap-2 text-sm text-gray-600">
          <input type="checkbox" required className="w-4 h-4 mt-0.5 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
          <span>
            I agree to the{' '}
            <a href="#" className="text-brand-600 hover:text-brand-700 font-medium">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-brand-600 hover:text-brand-700 font-medium">Privacy Policy</a>
          </span>
        </label>

        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
          {loading ? <Spinner size={20} className="text-white" /> : <>Create Account <ArrowRight className="w-5 h-5" /></>}
        </Button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 hover:text-brand-700 font-semibold">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
