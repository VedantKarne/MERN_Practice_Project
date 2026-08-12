/**
 * components/ui/Spinner.tsx
 */

import React from 'react';
import { cn } from '../../utils/cn';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-white/10 border-t-brand-500',
        sizeStyles[size],
        className
      )}
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-surface-950">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-sm text-slate-400 animate-pulse-soft">Loading...</p>
      </div>
    </div>
  );
}
