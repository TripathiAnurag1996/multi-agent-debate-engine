'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ConsensusRingProps {
  score: number; // 0 to 100
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

/**
 * SVG-based circular progress ring for system consensus visualization.
 * Features score-driven color thresholds and animated count-up.
 */
export function ConsensusRing({ score, size = 'md', animated = true, className }: ConsensusRingProps) {
  const [displayScore, setDisplayScore] = React.useState(0);
  
  // Animation for the number count-up
  const initialScoreRef = React.useRef(displayScore);
  
  React.useEffect(() => {
    if (!animated) {
      setDisplayScore(score);
      return;
    }

    let start: number | null = null;
    const duration = 800; // ms
    const initialScoreValue = initialScoreRef.current;

    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(initialScoreValue + (score - initialScoreValue) * easeProgress);
      
      setDisplayScore(current);
      initialScoreRef.current = current;
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [score, animated]);

  const sizes = {
    sm: { size: 60, stroke: 3, font: 16 },
    md: { size: 80, stroke: 4, font: 22 },
    lg: { size: 120, stroke: 4, font: 32 },
  };

  const { size: dim, stroke, font } = sizes[size];
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  // Score color is now strictly gold for the Obsidian theme

  return (
    <div 
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: dim, height: dim }}
      role="progressbar"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="System Consensus Score"
    >
      <svg
        width={dim}
        height={dim}
        className="-rotate-90"
      >
        <defs>
          <linearGradient id="consensusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8B84B" />
            <stop offset="100%" stopColor="#B8860B" />
          </linearGradient>
          <filter id="goldGlow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        {/* Outer Track */}
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          stroke="#E1E1E4"
          strokeWidth={stroke}
          fill="transparent"
        />
        {/* Progress Ring */}
        <motion.circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          stroke="url(#consensusGradient)"
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ 
            filter: score > 0 ? 'url(#goldGlow)' : 'none',
            strokeLinecap: 'round'
          }}
        />
      </svg>
      
      {/* Center Score Text */}
      <span 
        className="absolute font-display font-black text-brand-gold"
        style={{ fontSize: font }}
      >
        {displayScore}
      </span>
    </div>
  );
}
