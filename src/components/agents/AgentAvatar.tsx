'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type AgentState = 'idle' | 'active' | 'thinking' | 'approved' | 'rejected';
export type AgentType = 'Creator' | 'Critic' | 'Engagement' | 'Guardian' | 'BrandVoice';

interface AgentAvatarProps {
  agent: AgentType;
  state: AgentState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AGENT_CONFIG = {
  Creator: {
    color: '#005696',
    bg: '#f0f7ff',
    border: 'rgba(0, 86, 150, 0.4)',
    shadow: '0 0 16px rgba(0, 86, 150, 0.1)',
    image: '/creator_avatar.png'
  },
  Critic: {
    color: '#d32f2f',
    bg: '#fff5f5',
    border: 'rgba(211, 47, 47, 0.4)',
    shadow: '0 0 16px rgba(211, 47, 47, 0.1)',
    image: '/critic_avatar.png'
  },
  Engagement: {
    color: '#2e7d32',
    bg: '#f1f8f1',
    border: 'rgba(46, 125, 50, 0.4)',
    shadow: '0 0 16px rgba(46, 125, 50, 0.1)',
    image: '/audience_avatar.png'
  },
  Guardian: {
    color: '#e8b84b',
    bg: '#fffbf0',
    border: 'rgba(232, 184, 75, 0.4)',
    shadow: '0 0 16px rgba(232, 184, 75, 0.1)',
    image: '/logic_avatar.png'
  },
  BrandVoice: {
    color: '#3a9d95',
    bg: '#f0fbfb',
    border: 'rgba(58, 157, 149, 0.4)',
    shadow: '0 0 16px rgba(58, 157, 149, 0.1)',
    image: '/precision_avatar.png'
  },
};

const sizes = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-32 w-32',
};

export function AgentAvatar({ agent, state, size = 'md', className }: AgentAvatarProps) {
  const config = AGENT_CONFIG[agent];

  const isActive = state === 'active' || state === 'thinking';
  const isThinking = state === 'thinking';
  const isApproved = state === 'approved';
  const isInactive = state === 'idle';

  return (
    <div className={cn("relative flex items-center justify-center shrink-0", sizes[size], className)}>
      <motion.div
        role="img"
        aria-label={`${agent} agent — ${state}`}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "relative rounded-full border transition-all duration-500 flex items-center justify-center overflow-hidden w-full h-full",
          isThinking && "ring-2 ring-brand-gold ring-offset-2 ring-offset-white",
          isApproved && "border-brand-teal ring-2 ring-brand-teal/20",
          !isActive && "border-surface-3"
        )}
        style={{
          boxShadow: isThinking ? `0 0 20px color-mix(in srgb, var(--color-brand-gold), transparent 60%)` : config.shadow,
        }}
      >
        {/* Avatar Image with Grayscale Filter for Inactive State */}
        <motion.img
          src={config.image}
          alt={agent}
          className={cn(
            "w-full h-full object-cover transition-all duration-700",
            isInactive && "grayscale opacity-60",
            isThinking && "scale-110"
          )}
          animate={isThinking ? {
            opacity: [0.8, 1, 0.8],
            scale: [1, 1.05, 1]
          } : {}}
          transition={isThinking ? {
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          } : {}}
        />

        {/* Status Overlays */}
        {isThinking && (
          <div className="absolute inset-0 bg-brand-gold/5 animate-pulse pointer-events-none" />
        )}
        
        {isApproved && (
          <div className="absolute inset-0 bg-brand-teal/5 pointer-events-none" />
        )}
      </motion.div>

      {/* Floating Status Badge (Optional subtle indicator) */}
      {isThinking && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-gold opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-gold"></span>
        </span>
      )}
    </div>
  );
}
