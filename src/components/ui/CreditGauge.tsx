'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface CreditGaugeProps {
  current: number;
  max: number;
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * SVG-based arc gauge (270°) for usage credit visualization.
 */
export function CreditGauge({ current, max, size = 'sm', className }: CreditGaugeProps) {
  const ratio = max > 0 ? current / max : 0;
  
  // SVG Math Helpers
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
  };

  const dim = size === 'sm' ? 48 : 80;
  const stroke = size === 'sm' ? 3 : 4;
  const radius = (dim - stroke) / 2;
  const center = dim / 2;

  // 270 degree arc from 135 to 405 (135 + 270)
  const startAngle = 135;
  const sweep = 270;
  const endAngle = startAngle + (ratio * sweep);
  const trackEndAngle = startAngle + sweep;

  const getCreditColor = () => {
    if (ratio > 0.4) return 'url(#creditGradient)';
    if (ratio > 0.2) return '#E8B84B'; // gold
    return '#E07060'; // counter/error red
  };

  const isWarning = current <= 1;

  return (
    <div 
      className={cn(
        "relative flex items-center justify-center", 
        isWarning && "animate-pulse-gold rounded-full",
        className
      )}
      style={{ width: dim, height: dim }}
      title={`${current} credits remaining`}
      aria-label={`${current} credits remaining`}
    >
      <svg width={dim} height={dim}>
        <defs>
          <linearGradient id="creditGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E8B84B" />
            <stop offset="100%" stopColor="#4ECDC4" />
          </linearGradient>
        </defs>
        {/* Track */}
        <path
          d={describeArc(center, center, radius, startAngle, trackEndAngle)}
          fill="none"
          stroke="#1F1F24"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Fill */}
        <path
          d={describeArc(center, center, radius, startAngle, Math.max(startAngle + 0.1, endAngle))}
          fill="none"
          stroke={getCreditColor()}
          strokeWidth={stroke}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      
      {/* Center Label */}
      <div className="absolute flex flex-col items-center justify-center pt-1">
        {current === 0 ? (
          <span className="text-[10px] font-bold text-error uppercase leading-none font-display">Upgrade</span>
        ) : (
          <>
            <span 
              className={cn(
                "font-display font-black leading-none text-brand-gold shadow-glow-gold/10",
                size === 'sm' ? "text-[14px]" : "text-[22px]"
              )}
            >
              {current}
            </span>
            {size === 'lg' && (
              <span className="text-[8px] font-bold text-text-tertiary uppercase mt-1 tracking-wider">Credits</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
