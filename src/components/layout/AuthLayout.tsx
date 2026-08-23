import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Leaf } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  sideContent?: ReactNode;
}

export default function AuthLayout({ children, title, subtitle, sideContent }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left side — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-700 via-brand-800 to-accent-800 p-12 flex-col justify-between overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(6,182,212,0.3) 0%, transparent 50%)',
          }}
        />
        <Link to="/" className="relative flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center shadow-lg">
            <Recycle className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">
            EcoLoop<span className="text-brand-400"> AI</span>
          </span>
        </Link>

        <div className="relative text-white">
          {sideContent || (
            <>
              <Leaf className="w-12 h-12 text-earth-300 mb-6 animate-float" />
              <h2 className="text-3xl font-display font-bold mb-4">
                Join the Circular Economy
              </h2>
              <p className="text-brand-100 text-lg leading-relaxed max-w-md">
                Connect with a global network of providers and receivers. Turn surplus into
                sustainability with AI-powered resource recovery.
              </p>
              <div className="mt-8 space-y-3">
                {['AI-powered matching', 'Real-time tracking', 'Verified network', 'Impact analytics'].map(
                  (item) => (
                    <div key={item} className="flex items-center gap-2 text-brand-100">
                      <div className="w-1.5 h-1.5 rounded-full bg-earth-300" />
                      {item}
                    </div>
                  ),
                )}
              </div>
            </>
          )}
        </div>

        <p className="relative text-brand-300 text-sm">© 2026 EcoLoop AI. Building a sustainable future.</p>
      </div>

      {/* Right side — form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gradient-to-br from-brand-50 via-white to-accent-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <Recycle className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-gray-900">
              EcoLoop<span className="text-brand-600"> AI</span>
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
