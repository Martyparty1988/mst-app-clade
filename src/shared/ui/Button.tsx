/**
 * MST Button Component
 * 
 * iOS-style button s různými variantami.
 */

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    bg-ios-blue text-white
    active:bg-blue-600
    disabled:bg-ios-gray-3 disabled:text-ios-gray
  `,
  secondary: `
    bg-ios-gray-5 text-ios-blue
    active:bg-ios-gray-4
    disabled:bg-ios-gray-5 disabled:text-ios-gray
  `,
  ghost: `
    bg-transparent text-ios-blue
    active:bg-ios-gray-5
    disabled:text-ios-gray
  `,
  danger: `
    bg-ios-red text-white
    active:bg-red-600
    disabled:bg-ios-gray-3 disabled:text-ios-gray
  `,
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-ios-footnote rounded-ios',
  md: 'h-11 px-4 text-ios-body rounded-ios-lg',
  lg: 'h-14 px-6 text-ios-headline rounded-ios-xl',
};

/**
 * Button component
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2
        font-semibold
        transition-all duration-100
        touch-target touch-feedback
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'pointer-events-none' : ''}
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <LoadingSpinner size={size} />
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}

/**
 * IconButton - button s pouze ikonou
 */
export interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'children'> {
  icon: React.ReactNode;
  label: string; // Pro accessibility
}

export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}: IconButtonProps) {
  const iconSizes: Record<ButtonSize, string> = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  return (
    <button
      aria-label={label}
      className={`
        inline-flex items-center justify-center
        rounded-full
        transition-all duration-100
        touch-feedback
        ${variantStyles[variant]}
        ${iconSizes[size]}
        ${className}
      `}
      {...props}
    >
      {props.loading ? <LoadingSpinner size={size} /> : icon}
    </button>
  );
}

/**
 * TextButton - iOS style text button
 */
export interface TextButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: 'blue' | 'red' | 'gray';
}

export function TextButton({
  color = 'blue',
  disabled,
  className = '',
  children,
  ...props
}: TextButtonProps) {
  const colorStyles = {
    blue: 'text-ios-blue active:text-blue-600',
    red: 'text-ios-red active:text-red-600',
    gray: 'text-ios-gray active:text-gray-600',
  };

  return (
    <button
      className={`
        text-ios-body font-normal
        transition-colors duration-100
        touch-target touch-feedback
        disabled:text-ios-gray-3
        ${colorStyles[color]}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Internal loading spinner for buttons
 */
function LoadingSpinner({ size }: { size: ButtonSize }) {
  const spinnerSizes: Record<ButtonSize, string> = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <svg
      className={`animate-spin ${spinnerSizes[size]}`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
