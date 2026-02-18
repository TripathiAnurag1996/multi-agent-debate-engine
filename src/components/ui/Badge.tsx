import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 
    | 'primary' | 'secondary' | 'outline' | 'success' | 'warning' | 'error' | 'info'
    | 'approve' | 'counter' | 'pending' | 'thinking' | 'block' | 'pro' | 'free' | 'team';
}

/**
 * Small status badge with Consensus styling.
 */
function Badge({ className, variant = 'primary', ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    primary: 'bg-brand-gold/10 text-brand-gold border-brand-gold/20',
    secondary: 'bg-surface-3 text-text-secondary border-surface-3',
    outline: 'bg-transparent text-text-tertiary border-surface-3',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    error: 'bg-error/10 text-error border-error/20',
    info: 'bg-brand-teal/10 text-brand-teal border-brand-teal/20',
    
    // Vote Badges
    approve: 'bg-success/10 border-success/20 text-success uppercase font-bold text-[11px] tracking-[0.05em]',
    counter: 'bg-error/10 border-error/20 text-error uppercase font-bold text-[11px] tracking-[0.05em]',
    block: 'bg-error/10 text-error border-error/20 uppercase font-bold text-[11px] tracking-[0.05em]',
    pending: 'bg-surface-3 border-surface-3 text-text-tertiary uppercase font-bold text-[11px] tracking-[0.05em]',
    thinking: 'bg-surface-3 border-surface-3 text-text-tertiary uppercase font-bold text-[11px] tracking-[0.05em]',
    
    // Tier Badges
    pro: 'bg-linear-to-br from-brand-gold to-brand-teal text-white border-none shadow-sm',
    free: 'bg-base-metal/20 border-base-metal/30 text-text-tertiary',
    team: 'bg-brand-teal/10 text-brand-teal border-brand-teal/20',
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-colors whitespace-nowrap",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

/**
 * Convenience component for agent votes.
 */
function VoteBadge({ vote, className }: { vote: 'approve' | 'counter' | 'pending' | 'thinking' | 'block'; className?: string }) {
  const labels = {
    approve: 'Approved',
    counter: 'Revision',
    block: 'Refused',
    pending: 'Thinking',
    thinking: 'Thinking',
  };

  return (
    <Badge variant={vote} className={className}>
      {labels[vote]}
    </Badge>
  );
}

/**
 * Convenience component for user tiers.
 */
function TierBadge({ tier, className }: { tier: 'pro' | 'free' | 'team'; className?: string }) {
  return (
    <Badge variant={tier} className={cn("uppercase", className)}>
      {tier}
    </Badge>
  );
}

export { Badge, VoteBadge, TierBadge };
