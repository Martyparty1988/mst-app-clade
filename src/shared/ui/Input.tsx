/**
 * MST Input Components
 * 
 * iOS-style form inputs.
 */

import React, { forwardRef } from 'react';

/**
 * TextInput
 */
export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'md' | 'lg';
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      size = 'md',
      className = '',
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      md: 'h-11 text-ios-body',
      lg: 'h-14 text-ios-title3',
    };

    const inputId = props.id ?? props.name;

    return (
      <div className={className}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-ios-subhead text-gray-700 mb-1.5"
          >
            {label}
          </label>
        )}

        {/* Input container */}
        <div className="relative">
          {/* Left icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-ios-gray">
              {leftIcon}
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full rounded-ios-lg
              bg-ios-gray-6 border
              px-4
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${sizeClasses[size]}
              ${
                error
                  ? 'border-ios-red focus:border-ios-red focus:ring-ios-red/20'
                  : 'border-transparent focus:border-ios-blue focus:ring-ios-blue/20'
              }
              focus:outline-none focus:ring-4
              placeholder:text-ios-gray-2
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-150
            `}
            {...props}
          />

          {/* Right icon */}
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-ios-gray">
              {rightIcon}
            </div>
          )}
        </div>

        {/* Error or hint */}
        {(error || hint) && (
          <p
            className={`
              mt-1.5 text-ios-caption1
              ${error ? 'text-ios-red' : 'text-ios-gray'}
            `}
          >
            {error ?? hint}
          </p>
        )}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';

/**
 * TextArea
 */
export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, hint, className = '', ...props }, ref) => {
    const inputId = props.id ?? props.name;

    return (
      <div className={className}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-ios-subhead text-gray-700 mb-1.5"
          >
            {label}
          </label>
        )}

        {/* Textarea */}
        <textarea
          ref={ref}
          id={inputId}
          className={`
            w-full rounded-ios-lg
            bg-ios-gray-6 border
            px-4 py-3
            text-ios-body
            min-h-[100px] resize-none
            ${
              error
                ? 'border-ios-red focus:border-ios-red focus:ring-ios-red/20'
                : 'border-transparent focus:border-ios-blue focus:ring-ios-blue/20'
            }
            focus:outline-none focus:ring-4
            placeholder:text-ios-gray-2
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-150
          `}
          {...props}
        />

        {/* Error or hint */}
        {(error || hint) && (
          <p
            className={`
              mt-1.5 text-ios-caption1
              ${error ? 'text-ios-red' : 'text-ios-gray'}
            `}
          >
            {error ?? hint}
          </p>
        )}
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';

/**
 * Select
 */
export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  error?: string;
  options: readonly SelectOption[];
  placeholder?: string;
  size?: 'md' | 'lg';
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      options,
      placeholder,
      size = 'md',
      className = '',
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      md: 'h-11 text-ios-body',
      lg: 'h-14 text-ios-title3',
    };

    const inputId = props.id ?? props.name;

    return (
      <div className={className}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-ios-subhead text-gray-700 mb-1.5"
          >
            {label}
          </label>
        )}

        {/* Select */}
        <div className="relative">
          <select
            ref={ref}
            id={inputId}
            className={`
              w-full rounded-ios-lg
              bg-ios-gray-6 border
              px-4 pr-10
              appearance-none
              ${sizeClasses[size]}
              ${
                error
                  ? 'border-ios-red focus:border-ios-red focus:ring-ios-red/20'
                  : 'border-transparent focus:border-ios-blue focus:ring-ios-blue/20'
              }
              focus:outline-none focus:ring-4
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-150
            `}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {/* Chevron */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ios-gray">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="mt-1.5 text-ios-caption1 text-ios-red">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

/**
 * Checkbox
 */
export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <label className={`flex items-center gap-3 touch-target ${className}`}>
        <input
          ref={ref}
          type="checkbox"
          className={`
            w-6 h-6 rounded-md
            border-2 border-ios-gray-3
            text-ios-blue
            focus:ring-2 focus:ring-ios-blue/20 focus:ring-offset-0
            transition-colors duration-150
          `}
          {...props}
        />
        <span className="text-ios-body text-gray-900">{label}</span>
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';

/**
 * Toggle / Switch
 */
export interface ToggleProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <label className={`flex items-center justify-between touch-target ${className}`}>
        {label && <span className="text-ios-body text-gray-900">{label}</span>}
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            className="sr-only peer"
            {...props}
          />
          <div
            className={`
              w-[51px] h-[31px] rounded-full
              bg-ios-gray-4
              peer-checked:bg-ios-green
              peer-disabled:opacity-50
              transition-colors duration-200
            `}
          />
          <div
            className={`
              absolute top-[2px] left-[2px]
              w-[27px] h-[27px] rounded-full
              bg-white shadow-md
              peer-checked:translate-x-5
              transition-transform duration-200
            `}
          />
        </div>
      </label>
    );
  }
);

Toggle.displayName = 'Toggle';
