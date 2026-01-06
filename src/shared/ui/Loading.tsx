/**
 * MST Loading Components
 * 
 * Spinner a loading state komponenty.
 */

import React from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps {
  size?: SpinnerSize;
  color?: string;
  className?: string;
}

const sizeMap: Record<SpinnerSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

/**
 * Spinner - iOS style loading spinner
 */
export function Spinner({
  size = 'md',
  color = 'text-ios-blue',
  className = '',
}: SpinnerProps) {
  return (
    <svg
      className={`animate-spin ${sizeMap[size]} ${color} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Načítání"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

/**
 * LoadingScreen - fullscreen loading state
 */
export interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Načítání...' }: LoadingScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
      <Spinner size="xl" />
      <p className="text-ios-subhead text-ios-gray">{message}</p>
    </div>
  );
}

/**
 * LoadingOverlay - overlay s loading state
 */
export interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-overlay flex items-center justify-center bg-white/80 backdrop-blur-sm animate-fade-in">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        {message && (
          <p className="text-ios-footnote text-ios-gray">{message}</p>
        )}
      </div>
    </div>
  );
}

/**
 * Skeleton - loading placeholder
 */
export interface SkeletonProps {
  width?: string;
  height?: string;
  rounded?: boolean;
  className?: string;
}

export function Skeleton({
  width = 'w-full',
  height = 'h-4',
  rounded = false,
  className = '',
}: SkeletonProps) {
  return (
    <div
      className={`
        animate-pulse bg-ios-gray-4
        ${width} ${height}
        ${rounded ? 'rounded-full' : 'rounded-ios'}
        ${className}
      `}
    />
  );
}

/**
 * SkeletonCard - skeleton pro kartu
 */
export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`card p-4 space-y-3 ${className}`}>
      <Skeleton height="h-5" width="w-3/4" />
      <Skeleton height="h-4" width="w-1/2" />
      <div className="flex gap-2 pt-2">
        <Skeleton height="h-8" width="w-20" />
        <Skeleton height="h-8" width="w-20" />
      </div>
    </div>
  );
}

/**
 * SkeletonList - skeleton pro seznam
 */
export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-4 flex items-center gap-3">
          <Skeleton width="w-10" height="h-10" rounded />
          <div className="flex-1 space-y-2">
            <Skeleton height="h-4" width="w-3/4" />
            <Skeleton height="h-3" width="w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
