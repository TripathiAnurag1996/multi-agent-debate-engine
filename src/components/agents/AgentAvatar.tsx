'use client';

import * as React from 'react';
import Lottie from 'lottie-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type AgentState = 'idle' | 'active' | 'thinking' | 'approved' | 'rejected';
export type AgentType = 'Creator' | 'Critic' | 'Engagement' | 'Guardian' | 'BrandVoice';

interface AgentAvatarProps {
  agent: AgentType;
  state: AgentState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AGENT_CONFIG = {
  Creator: {
    color: '#7B68EE',
    bg: '#16152A',
    border: 'rgba(123, 104, 238, 0.4)',
    shadow: '0 0 16px rgba(123, 104, 238, 0.2)',
    hoverShadow: '0 0 24px rgba(123, 104, 238, 0.4)',
  },
  Critic: {
    color: '#E8B84B',
    bg: '#1C1800',
    border: 'rgba(232, 184, 75, 0.4)',
    shadow: '0 0 16px rgba(232, 184, 75, 0.2)',
    hoverShadow: '0 0 24px rgba(232, 184, 75, 0.4)',
  },
  Engagement: {
    color: '#4ECDC4',
    bg: '#0A1E1D',
    border: 'rgba(78, 205, 196, 0.4)',
    shadow: '0 0 16px rgba(78, 205, 196, 0.2)',
    hoverShadow: '0 0 24px rgba(78, 205, 196, 0.4)',
  },
  Guardian: {
    color: '#95E1A3',
    bg: '#0D1F10',
    border: 'rgba(149, 225, 163, 0.4)',
    shadow: '0 0 16px rgba(149, 225, 163, 0.2)',
    hoverShadow: '0 0 24px rgba(149, 225, 163, 0.4)',
  },
  BrandVoice: {
    color: '#F4A261',
    bg: '#1F1208',
    border: 'rgba(244, 162, 97, 0.4)',
    shadow: '0 0 16px rgba(244, 162, 97, 0.2)',
    hoverShadow: '0 0 24px rgba(244, 162, 97, 0.4)',
  },
};

const sizes = {
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-32 w-32',
};

export function AgentAvatar({ agent, state, size = 'md', className }: AgentAvatarProps) {
  const config = AGENT_CONFIG[agent];
  const [animationData, setAnimationData] = React.useState<object | null>(null);
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
    fetch(`/agents/${agent.toLowerCase()}/${state}.json`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => setAnimationData(data as object))
      .catch(() => {
        setHasError(true);
        setAnimationData(null);
      });
  }, [agent, state]);

  const isActive = state === 'active' || state === 'thinking';
  const isApproved = state === 'approved';
  const isRejected = state === 'rejected';

  return (
    <div className={cn("relative flex items-center justify-center", sizes[size], className)}>
      <motion.div
        role="img"
        aria-label={`${agent} agent — ${state}`}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={cn(
          "relative rounded-full border transition-all duration-200 flex items-center justify-center p-1 w-full h-full group",
          isActive ? "border-opacity-100 opacity-100" : "border-opacity-40",
          state === 'idle' && "animate-float",
          isApproved && "animate-approved",
          isRejected && "animate-rejected"
        )}
        style={{
          backgroundColor: config.bg,
          borderColor: isActive ? config.color : config.border,
          boxShadow: config.shadow,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = config.hoverShadow;
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = config.shadow;
        }}
      >
        {/* Active Pulse Ring */}
        {isActive && (
          <div
            className="absolute inset-0 rounded-full animate-ping opacity-20 pointer-events-none"
            style={{ backgroundColor: config.color }}
          />
        )}

        {/* Lottie Animation or Fallback */}
        {animationData && !hasError ? (
          <Lottie
            animationData={animationData}
            loop={state === 'idle' || state === 'active' || state === 'thinking'}
            className="w-full h-full"
            onError={() => setHasError(true)}
          />
        ) : (
          <div 
            className="w-full h-full flex items-center justify-center rounded-full"
            style={{ color: config.color }}
          >
            <span className="text-xl font-bold font-display">{agent[0]}</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
