/**
 * MST Card Components
 * 
 * iOS-style karty a kontejnery.
 */

import React from 'react';

/**
 * Card - základní karta
 */
export interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Padding uvnitř karty */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Klikatelná karta */
  onPress?: () => void;
}

export function Card({
  children,
  className = '',
  padding = 'md',
  onPress,
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
  };

  const Component = onPress ? 'button' : 'div';

  return (
    <Component
      onClick={onPress}
      className={`
        bg-white rounded-ios-lg shadow-ios
        ${paddingClasses[padding]}
        ${onPress ? 'touch-feedback w-full text-left' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}

/**
 * CardHeader - header karty
 */
export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export function CardHeader({
  title,
  subtitle,
  action,
  className = '',
}: CardHeaderProps) {
  return (
    <div className={`flex items-start justify-between ${className}`}>
      <div className="flex-1 min-w-0">
        <h3 className="text-ios-headline text-gray-900 truncate">{title}</h3>
        {subtitle && (
          <p className="text-ios-subhead text-ios-gray mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
      {action && <div className="ml-3 flex-shrink-0">{action}</div>}
    </div>
  );
}

/**
 * CardContent - obsah karty
 */
export interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return <div className={className}>{children}</div>;
}

/**
 * CardFooter - footer karty
 */
export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
  divided?: boolean;
}

export function CardFooter({
  children,
  className = '',
  divided = false,
}: CardFooterProps) {
  return (
    <div
      className={`
        ${divided ? 'border-t border-ios-gray-4 pt-3 mt-3' : 'mt-3'}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

/**
 * StatCard - karta se statistikou
 */
export interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  trend,
  className = '',
}: StatCardProps) {
  return (
    <Card className={className}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-ios-caption1 text-ios-gray uppercase tracking-wide">
            {label}
          </p>
          <p className="text-ios-title1 font-semibold text-gray-900 mt-1">
            {value}
          </p>
          {subtitle && (
            <p className="text-ios-caption1 text-ios-gray mt-0.5">{subtitle}</p>
          )}
          {trend && (
            <div
              className={`
                flex items-center gap-1 mt-1
                ${trend.isPositive ? 'text-ios-green' : 'text-ios-red'}
              `}
            >
              <svg
                className={`w-3 h-3 ${trend.isPositive ? '' : 'rotate-180'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-ios-caption1 font-medium">
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-full bg-ios-gray-5 flex items-center justify-center">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}

/**
 * CardGroup - skupina karet s oddělovači
 */
export interface CardGroupProps {
  children: React.ReactNode;
  className?: string;
}

export function CardGroup({ children, className = '' }: CardGroupProps) {
  const childArray = React.Children.toArray(children);

  return (
    <div className={`bg-white rounded-ios-lg shadow-ios overflow-hidden ${className}`}>
      {childArray.map((child, index) => (
        <React.Fragment key={index}>
          {child}
          {index < childArray.length - 1 && <div className="divider" />}
        </React.Fragment>
      ))}
    </div>
  );
}

/**
 * CardGroupItem - položka v CardGroup
 */
export interface CardGroupItemProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
}

export function CardGroupItem({
  children,
  onPress,
  className = '',
}: CardGroupItemProps) {
  const Component = onPress ? 'button' : 'div';

  return (
    <Component
      onClick={onPress}
      className={`
        w-full px-4 py-3
        ${onPress ? 'touch-feedback text-left' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}
