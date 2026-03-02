'use client';

import * as React from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENT_ROLES, AgentType } from '@/types/agents';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip';

interface AgentPresenceIndicatorProps {
  score: number;
  activeAgents?: AgentType[];
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Global trust signal for agent-generated content.
 * Displays consensus score and 5-agent ensemble status.
 */
export function AgentPresenceIndicator({ 
  score, 
  activeAgents = [], 
  className,
  size = 'md' 
}: AgentPresenceIndicatorProps) {
  const allRoles = Object.values(AGENT_ROLES);

  return (
    <div className={cn("inline-flex items-center gap-4 py-1.5 px-3 rounded-full bg-surface-2/40 border border-surface-3/50 backdrop-blur-sm", className)}>
      <div className="flex items-center gap-2">
        <ShieldCheck className={cn("text-brand-gold", size === 'sm' ? "h-3.5 w-3.5" : "h-4 w-4")} />
        <span className={cn("font-bold tracking-tight text-text-secondary whitespace-nowrap", size === 'sm' ? "text-[10px]" : "text-[11px]")}>
          COLLABORATIVE INTELLIGENCE
        </span>
      </div>

      <div className="h-3 w-px bg-surface-3/50" />

      {/* Ensemble Dots */}
      <div className="flex items-center gap-1.5 px-1">
        {allRoles.map((role) => {
          const isActive = activeAgents.includes(role.type);
          return (
            <Tooltip key={role.type} content={`${role.label}: ${role.description}`}>
              <div 
                className={cn(
                  "rounded-full transition-all duration-300",
                  size === 'sm' ? "h-1.5 w-1.5" : "h-2 w-2",
                  isActive ? "opacity-100 scale-110" : "bg-surface-4 opacity-40"
                )}
                style={{ backgroundColor: isActive ? role.color : undefined }}
              />
            </Tooltip>
          );
        })}
      </div>

      <div className="h-3 w-px bg-surface-3/50" />

      {/* Confidence Metrics */}
      <div className="flex items-center gap-1.5">
        <span className={cn("font-black text-text-insight", size === 'sm' ? "text-[11px]" : "text-[13px]")}>
          {score}%
        </span>
        <span className={cn("font-medium text-text-tertiary", size === 'sm' ? "text-[9px]" : "text-[10px]")}>
          CONSENSUS
        </span>
      </div>
    </div>
  );
}
