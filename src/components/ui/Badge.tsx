import { type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'brand' | 'accent' | 'earth' | 'error' | 'warning' | 'success' | 'neutral';
  className?: string;
  onClose?: () => void;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  brand: 'bg-brand-100 text-brand-800',
  accent: 'bg-accent-100 text-accent-800',
  earth: 'bg-earth-100 text-earth-800',
  error: 'bg-error-100 text-error-700',
  warning: 'bg-warning-100 text-warning-700',
  success: 'bg-success-100 text-success-700',
  neutral: 'bg-gray-100 text-gray-700',
};

export default function Badge({ children, variant = 'neutral', className = '', onClose }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${variantClasses[variant]} ${className}`}
    >
      {children}
      {onClose && (
        <button onClick={onClose} className="ml-0.5 hover:opacity-70 transition-opacity">
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
