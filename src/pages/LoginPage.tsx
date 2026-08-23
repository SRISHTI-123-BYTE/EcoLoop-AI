import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import { Input } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Spinner';

export default function LoginPage() {
  const { login } = useAuth();
  const { resendVerificationEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [verificationNeeded, setVerificationNeeded] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const registrationMessage = (location.state as { message?: string } | null)?.message;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setVerificationNeeded(false);
    setVerificationSent(false);
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    const result = await login(email, password, rememberMe);
    setLoading(false);
    if (result.success) {
      navigate(result.role === 'admin' ? '/admin/dashboard' : result.role === 'provider' ? '/provider/dashboard' : '/receiver/dashboard');
    } else {
      setError(result.error || 'Login failed. Please try again.');
      setVerificationNeeded(result.error === 'Please verify your email before signing in.');
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    const result = await resendVerificationEmail(email, password);
    setResendLoading(false);
    if (result.success) {
      setVerificationSent(true);
      setError('');
    } else {
      setError(result.error || 'Unable to resend the verification email.');
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your EcoLoop AI account to continue your sustainability journey."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {registrationMessage && (
          <div className="p-3 rounded-xl bg-success-50 border border-success-200 text-success-700 text-sm">
            {registrationMessage}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-error-50 border border-error-200 text-error-700 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}
        {verificationNeeded && !verificationSent && (
          <Button type="button" variant="outline" className="w-full" onClick={handleResendVerification} disabled={resendLoading}>
            {resendLoading ? <Spinner size={18} /> : 'Resend verification email'}
          </Button>
        )}
        {verificationSent && (
          <div className="p-3 rounded-xl bg-success-50 border border-success-200 text-success-700 text-sm">
            A new verification email was sent. Check your inbox and spam folder.
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          icon={<Mail className="w-4 h-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="mt-2 text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPassword ? 'Hide' : 'Show'} password
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
          {loading ? <Spinner size={20} className="text-white" /> : <>Sign In <ArrowRight className="w-5 h-5" /></>}
        </Button>

        <p className="text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-600 hover:text-brand-700 font-semibold">
            Create one
          </Link>
        </p>

      </form>
    </AuthLayout>
  );
}
