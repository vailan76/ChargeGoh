import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { CompatibilityStatus } from '@/lib/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'compatible' | 'partial' | 'incompatible' | 'neon' | 'neutral' | 'info';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  children,
  variant = 'neutral',
  size = 'md',
  ...props
}) => {
  const variants = {
    compatible: 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/40 shadow-[0_0_12px_rgba(0,255,102,0.2)]',
    partial: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
    incompatible: 'bg-red-500/15 text-red-400 border-red-500/40',
    neon: 'bg-[#00FF66] text-[#070709] font-bold border-[#00FF66]',
    neutral: 'bg-white/5 text-gray-300 border-white/10',
    info: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border backdrop-blur-md select-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export const CompatibilityBadge: React.FC<{
  status: CompatibilityStatus;
  reason?: string;
  className?: string;
  size?: 'sm' | 'md';
}> = ({ status, reason, className, size = 'md' }) => {
  if (status === 'COMPATIBLE') {
    return (
      <Badge variant="compatible" size={size} className={className}>
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>✓ 100% Compatible</span>
      </Badge>
    );
  }

  if (status === 'PARTIAL') {
    return (
      <Badge variant="partial" size={size} className={className}>
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>⚠ Slower Speed Match</span>
      </Badge>
    );
  }

  return (
    <Badge variant="incompatible" size={size} className={className}>
      <XCircle className="w-3.5 h-3.5 shrink-0" />
      <span>✕ Incompatible Plug</span>
    </Badge>
  );
};
