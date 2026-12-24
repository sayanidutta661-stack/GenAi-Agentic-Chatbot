import React from 'react';

export type ButtonVariant =
  | 'primary-blue'
  | 'primary-orange'
  | 'outline-teal'
  | 'dark'
  | 'ghost'
  | 'primary'
  | 'secondary';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  isPill?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2.5 gap-2',
  lg: 'text-base px-6 py-3.5 gap-2.5 font-semibold'
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  'primary-blue': 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-md shadow-blue-900/30 border border-blue-500/30',
  'primary': 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-md shadow-blue-900/30 border border-blue-500/30',
  'primary-orange': 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white shadow-md shadow-orange-950/30 border border-orange-500/30',
  'outline-teal': 'bg-transparent border border-teal-400 text-teal-400 hover:bg-teal-950/40 hover:border-teal-300',
  'dark': 'bg-[#1f2937] hover:bg-[#374151] text-gray-100 border border-gray-700 shadow-sm',
  'secondary': 'bg-[#1f2937] hover:bg-[#374151] text-gray-100 border border-gray-700 shadow-sm',
  'ghost': 'bg-transparent hover:bg-gray-800/60 text-gray-300 hover:text-white'
};

/** Returns button utility classes so links (`<a>` / `<Link>`) can share button styling without nesting `<button>` inside `<a>`. */
export function getButtonClasses({
  variant = 'primary-blue',
  size = 'md',
  isPill = false,
  fullWidth = false,
  disabled = false,
  className = ''
}: ButtonStyleOptions = {}): string {
  const radiusClass = isPill ? 'rounded-full' : 'rounded-lg';
  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = disabled
    ? 'opacity-50 cursor-not-allowed pointer-events-none'
    : 'active:scale-[0.98] transition-all duration-150';

  return `inline-flex items-center justify-center font-medium select-none ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${radiusClass} ${widthClass} ${disabledClass} ${className}`;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  isPill?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary-blue',
  size = 'md',
  isPill = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      className={getButtonClasses({ variant, size, isPill, fullWidth, disabled, className })}
      disabled={disabled}
      {...props}
    >
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
};
