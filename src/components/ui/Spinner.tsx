import { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: number;
  className?: string;
}

export function Spinner({ size = 20, className = '' }: SpinnerProps) {
  return <Loader2 className={`animate-spin text-brand-600 ${className}`} size={size} />;
}

interface FullScreenLoaderProps {
  message?: string;
}

export function FullScreenLoader({ message = 'Loading...' }: FullScreenLoaderProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand-50 via-white to-accent-50">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-brand-200" />
        <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-brand-600 animate-spin" />
      </div>
      <p className="text-gray-600 font-medium animate-pulse">{message}</p>
    </div>
  );
}

interface LoadingOverlayProps {
  children: ReactNode;
  loading: boolean;
}

export function LoadingOverlay({ children, loading }: LoadingOverlayProps) {
  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-sm rounded-2xl">
          <Spinner size={32} />
        </div>
      )}
      {children}
    </div>
  );
}
