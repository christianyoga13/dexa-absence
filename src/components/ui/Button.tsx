import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#780026] text-white border border-[#780026] hover:bg-[#9F1239] focus:ring-[#780026]',
  secondary:
    'bg-white text-[#1F1B17] border border-[#E0BEC1] hover:bg-[#FCF2EB] focus:ring-[#8C7072]',
  danger:
    'bg-[#BA1A1A] text-white border border-[#BA1A1A] hover:bg-[#93000A] focus:ring-[#BA1A1A]',
  ghost:
    'bg-transparent text-[#594143] hover:bg-[#FCF2EB] hover:text-[#1F1B17] focus:ring-[#8C7072]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded font-semibold transition-all duration-100 ease-out active:translate-y-[0.5px] focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
