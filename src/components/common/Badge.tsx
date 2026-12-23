import React from 'react';

export type BadgeVariant =
  | 'blue'
  | 'orange'
  | 'teal'
  | 'purple'
  | 'green'
  | 'gray'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'gray',
  size = 'sm',
  className = ''
}) => {
  const variantClasses: Record<BadgeVariant, string> = {
    blue: 'bg-blue-900/40 text-blue-300 border-blue-700/50',
    primary: 'bg-blue-900/40 text-blue-300 border-blue-700/50',
    orange: 'bg-orange-900/40 text-orange-300 border-orange-700/50',
    warning: 'bg-amber-900/40 text-amber-300 border-amber-700/50',
    teal: 'bg-teal-900/40 text-teal-300 border-teal-700/50',
    purple: 'bg-purple-900/40 text-purple-300 border-purple-700/50',
    green: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
    success: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
    gray: 'bg-gray-800 text-gray-300 border-gray-700',
    secondary: 'bg-gray-800 text-gray-300 border-gray-700'
  };

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 rounded-full',
    md: 'text-sm px-3 py-1 rounded-md'
  };

  return (
    <span className={`inline-flex items-center font-medium border ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}>
      {children}
    </span>
  );
};
