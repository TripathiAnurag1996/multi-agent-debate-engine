'use client';

import { motion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'outline' | 'flat';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  spotlight?: boolean;
}

/**
 * Flexible Card component for layout sections, post items, and agent feedback.
 * Features a cinematic spotlight effect that follows the cursor.
 */
function Card({ 
  className, 
  variant = 'glass', 
  padding = 'md', 
  spotlight = true,
  children, 
  ...props 
}: CardProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const variants = {
    default: 'rounded-2xl border border-surface-3 bg-white/50 shadow-sm',
    glass: 'glass-card', 
    outline: 'rounded-2xl border border-surface-3 bg-transparent',
    flat: 'rounded-2xl bg-black/5',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        "group relative overflow-hidden",
        variants[variant], 
        paddings[padding], 
        className
      )}
      {...props}
    >
      {spotlight && (
        <motion.div
           className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
           style={{
             background: useMotionTemplate`
               radial-gradient(
                 600px circle at ${mouseX}px ${mouseY}px,
                 rgba(232, 184, 75, 0.08),
                 transparent 80%
               )
             `,
           }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export { Card };
