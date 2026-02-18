'use client';

import React from 'react';

interface LoadingScreenProps {
  /** Message shown below the spinner, e.g. "Generating your post…" */
  message?: string;
  /** If true, renders a smaller inline loader instead of fullscreen */
  inline?: boolean;
}

/**
 * Full-page (or inline) loading state with an animated spinner and optional
 * message. Uses glassmorphism styling to match the Consensus design system.
 *
 * Usage:
 *   <LoadingScreen message="Agents are debating…" />
 *   <LoadingScreen inline message="Loading posts…" />
 */
export default function LoadingScreen({ message, inline = false }: LoadingScreenProps) {
  const Wrapper = inline ? 'div' : 'div';

  return (
    <Wrapper
      className={
        inline
          ? 'flex flex-col items-center justify-center py-12'
          : 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950/80 backdrop-blur-sm'
      }
      role="status"
      aria-live="polite"
      aria-label={message ?? 'Loading'}
    >
      {/* Glassmorphism card */}
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 shadow-2xl">
        {/* Animated concentric rings */}
        <div className="relative h-16 w-16">
          {/* Outer ring */}
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-indigo-500 border-r-purple-500" />
          {/* Middle ring — counter-rotate */}
          <div
            className="absolute inset-2 rounded-full border-2 border-transparent border-b-pink-500 border-l-indigo-400"
            style={{ animation: 'spin 1.2s linear infinite reverse' }}
          />
          {/* Inner dot pulse */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-3 w-3 animate-pulse rounded-full bg-linear-to-br from-indigo-400 to-purple-500" />
          </div>
        </div>

        {message && (
          <p className="max-w-xs text-center text-sm font-medium text-gray-300">{message}</p>
        )}

        {/* Subtle progress dots */}
        <div className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-indigo-400"
              style={{
                animation: 'pulse 1.4s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Screen-reader text */}
      <span className="sr-only">{message ?? 'Loading, please wait...'}</span>
    </Wrapper>
  );
}
