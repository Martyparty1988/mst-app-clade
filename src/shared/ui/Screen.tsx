/**
 * MST Screen Component
 * 
 * Základní layout pro všechny obrazovky.
 * Řeší safe-area, scrollování, header/footer.
 */

import React from 'react';

export interface ScreenProps {
  children: React.ReactNode;
  /** Header element (sticky top) */
  header?: React.ReactNode;
  /** Footer element (sticky bottom) */
  footer?: React.ReactNode;
  /** Additional class for main content */
  className?: string;
  /** Disable safe area padding */
  noSafeArea?: boolean;
  /** Background color class */
  bgColor?: string;
  /** Enable scroll */
  scrollable?: boolean;
}

/**
 * Screen - základní layout wrapper
 */
export function Screen({
  children,
  header,
  footer,
  className = '',
  noSafeArea = false,
  bgColor = 'bg-ios-gray-6',
  scrollable = true,
}: ScreenProps) {
  return (
    <div className={`flex flex-col h-full ${bgColor}`}>
      {/* Header */}
      {header && (
        <header
          className={`
            flex-shrink-0 z-header
            ${!noSafeArea ? 'safe-area-top' : ''}
          `}
        >
          {header}
        </header>
      )}

      {/* Main content */}
      <main
        className={`
          flex-1 min-h-0
          ${scrollable ? 'overflow-y-auto scrollbar-hide' : 'overflow-hidden'}
          ${!noSafeArea && !header ? 'safe-area-top' : ''}
          ${!noSafeArea && !footer ? 'safe-area-bottom' : ''}
          ${className}
        `}
      >
        {children}
      </main>

      {/* Footer */}
      {footer && (
        <footer
          className={`
            flex-shrink-0 z-header
            ${!noSafeArea ? 'safe-area-bottom' : ''}
          `}
        >
          {footer}
        </footer>
      )}
    </div>
  );
}

/**
 * ScreenHeader - iOS style navigation header
 */
export interface ScreenHeaderProps {
  title?: string;
  largeTitle?: boolean;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
  transparent?: boolean;
  className?: string;
}

export function ScreenHeader({
  title,
  largeTitle = false,
  leftAction,
  rightAction,
  transparent = false,
  className = '',
}: ScreenHeaderProps) {
  return (
    <div
      className={`
        ${transparent ? '' : 'glass border-b border-ios-gray-4'}
        ${className}
      `}
    >
      {/* Standard header row */}
      <div className="flex items-center justify-between h-11 px-4">
        {/* Left */}
        <div className="flex-1 flex justify-start">
          {leftAction}
        </div>

        {/* Center title (when not large) */}
        {title && !largeTitle && (
          <h1 className="text-ios-headline text-center flex-shrink-0 max-w-[60%] truncate">
            {title}
          </h1>
        )}

        {/* Right */}
        <div className="flex-1 flex justify-end">
          {rightAction}
        </div>
      </div>

      {/* Large title */}
      {title && largeTitle && (
        <div className="px-4 pb-2">
          <h1 className="text-ios-large-title">{title}</h1>
        </div>
      )}
    </div>
  );
}

/**
 * ScreenContent - padded content area
 */
export interface ScreenContentProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}

export function ScreenContent({
  children,
  className = '',
  padded = true,
}: ScreenContentProps) {
  return (
    <div className={`${padded ? 'px-4 py-4' : ''} ${className}`}>
      {children}
    </div>
  );
}
