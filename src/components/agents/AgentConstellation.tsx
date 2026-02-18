'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BrainCircuit, 
  Target, 
  Sparkles, 
  ShieldAlert, 
  Users,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENT_ROLES, AgentType } from '@/types/agents';
import { ConsensusRing } from '@/components/ui/ConsensusRing';
import { Tooltip } from '@/components/ui/Tooltip';

interface AgentNodeProps {
  type: AgentType;
  status: 'idle' | 'thinking' | 'done' | 'error';
  angle: number;
  radius: number;
  onClick?: () => void;
}

const AgentIcons = {
  Logic: BrainCircuit,
  Precision: Target,
  Creative: Sparkles,
  Critic: ShieldAlert,
  Audience: Users
};

function AgentNode({ type, status, angle, radius, onClick }: AgentNodeProps) {
  const role = AGENT_ROLES[type];
  const Icon = AgentIcons[type];
  
  // Calculate position based on angle
  const x = Math.cos((angle * Math.PI) / 180) * radius;
  const y = Math.sin((angle * Math.PI) / 180) * radius;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        x,
        y 
      }}
      className="absolute flex flex-col items-center gap-2 group"
      style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
    >
      <Tooltip content={`${role.label}: ${role.description}`}>
        <motion.button
          onClick={onClick}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            "relative flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all duration-500 shadow-lg",
            status === 'thinking' ? "animate-pulse" : "",
            status === 'done' ? "shadow-inner border-opacity-100" : "border-opacity-30"
          )}
          style={{ 
            backgroundColor: status === 'done' ? `${role.color}15` : 'white',
            borderColor: role.color,
            color: role.color
          }}
        >
          {status === 'thinking' && (
            <motion.div
              layoutId={`glow-${type}`}
              className="absolute inset-0 rounded-2xl opacity-40 blur-md"
              style={{ backgroundColor: role.color }}
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}
          <Icon className={cn("h-5 w-5 z-10", status === 'thinking' && "animate-spin-slow")} />
        </motion.button>
      </Tooltip>
      
      <span className={cn(
        "text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap",
        status === 'done' ? "text-text-primary" : "text-text-tertiary"
      )}>
        {role.label}
      </span>
    </motion.div>
  );
}

interface AgentConstellationProps {
  consensusScore: number;
  agentStates: Record<AgentType, 'idle' | 'thinking' | 'done' | 'error'>;
  className?: string;
  onAgentClick?: (type: AgentType) => void;
}

export function AgentConstellation({ 
  consensusScore, 
  agentStates, 
  className,
  onAgentClick 
}: AgentConstellationProps) {
  const types: AgentType[] = ['Logic', 'Precision', 'Creative', 'Critic', 'Audience'];

  return (
    <div className={cn("relative h-[400px] w-full flex items-center justify-center overflow-visible", className)}>
      {/* Central Consensus Core */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <ConsensusRing score={consensusScore} size="lg" />
        <div className="flex flex-col items-center">
            <span className="text-[10px] font-black tracking-[0.2em] text-brand-gold uppercase">Consensus Core</span>
            <span className="text-meta opacity-40">Aggregate Intelligence</span>
        </div>
      </div>

      {/* SVG Background Connections */}
      <svg className="absolute inset-0 h-full w-full pointer-events-none z-0 overflow-visible">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {types.map((type, i) => {
          const angle = (i * 360) / types.length - 90;
          const radius = 140;
          const x2 = 200 + Math.cos((angle * Math.PI) / 180) * radius;
          const y2 = 200 + Math.sin((angle * Math.PI) / 180) * radius;
          
          const isActive = agentStates[type] !== 'idle';
          const isDone = agentStates[type] === 'done';

          return (
            <React.Fragment key={`conn-${type}`}>
              {/* Static Connection */}
              <motion.line
                x1="50%"
                y1="50%"
                x2={`${50 + (Math.cos((angle * Math.PI) / 180) * 35)}%`}
                y2={`${50 + (Math.sin((angle * Math.PI) / 180) * 35)}%`}
                initial={{ opacity: 0 }}
                animate={{ opacity: isActive ? 0.3 : 0.1 }}
                stroke={isActive ? AGENT_ROLES[type].color : "#E1E1E4"}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Dynamic Flow */}
              {agentStates[type] === 'thinking' && (
                <motion.circle
                  r="3"
                  fill={AGENT_ROLES[type].color}
                  filter="url(#glow)"
                  initial={{ offset: 0 }}
                  animate={{ 
                    cx: ["50%", `${50 + (Math.cos((angle * Math.PI) / 180) * 35)}%`],
                    cy: ["50%", `${50 + (Math.sin((angle * Math.PI) / 180) * 35)}%`],
                    opacity: [0, 1, 0]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </svg>

      {/* Agent Nodes */}
      {types.map((type, i) => (
        <AgentNode
          key={type}
          type={type}
          status={agentStates[type]}
          angle={(i * 360) / types.length - 90}
          radius={140}
          onClick={() => onAgentClick?.(type)}
        />
      ))}
    </div>
  );
}
