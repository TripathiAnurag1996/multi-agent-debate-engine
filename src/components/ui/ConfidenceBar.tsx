'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface ConfidenceBarProps {
  value: number; // 0.0 to 1.0
  agentColor?: string;
  animated?: boolean;
  showLabel?: boolean;
  className?: string;
}

/**
 * Animated horizontal progress bar for individual agent confidence levels.
 * Standardized to Obsidian Gold theme.
 */
export function ConfidenceBar({ 
  value, 
  agentColor = '#E8B84B', 
  animated = true, 
  showLabel = false,
  className 
}: ConfidenceBarProps) {
  const [width, setWidth] = React.useState(0);

  React.useEffect(() => {
    if (!animated) {
      setWidth(value * 100);
      return;
    }

    const timer = setTimeout(() => {
      setWidth(value * 100);
    }, 100);

    return () => clearTimeout(timer);
  }, [value, animated]);

  return (
    <div className={cn("flex items-center gap-3 w-full", className)}>
      <div 
        className="relative h-2 w-full bg-surface-3 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={value * 100}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div 
          className="h-full rounded-full transition-all duration-600 ease-out"
          style={{ 
            width: `${width}%`,
            backgroundColor: agentColor,
          }}
        />
      </div>
      
      {showLabel && (
        <span className="w-8 shrink-0 text-right text-[11px] font-mono text-text-tertiary">
          {Math.round(value * 100)}%
        </span>
      )}
    </div>
  );
}
