'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass' | 'danger' | 'generate';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  magnetic?: boolean;
}

/**
 * Premium Consensus Button component with variants for glassmorphism,
 * gradients, and the cinematic 'magnetic' interaction state.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, loadingText, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    const baseStyles = 'relative inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 overflow-hidden';

    const variants = {
      primary: 'bg-brand-primary text-white shadow-md hover:brightness-110',
      secondary: 'bg-surface-3 text-text-secondary hover:bg-surface-4 hover:text-text-primary',
      outline: 'border border-surface-3 bg-transparent hover:bg-black/5 text-text-secondary hover:text-text-primary',
      ghost: 'bg-transparent hover:bg-black/5 text-text-tertiary hover:text-text-secondary',
      glass: 'glass-card', 
      danger: 'bg-error/10 text-error border border-error/25 hover:bg-error/20',
      generate: 'relative overflow-hidden bg-brand-primary border-none text-white font-bold hover:brightness-110 hover:shadow-studio active:scale-[0.99] active:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 w-full',
    };

    const sizes = {
      sm: 'h-9 px-4 text-xs',
      md: 'h-11 px-6 text-sm',
      lg: 'h-13 px-8 text-base',
      icon: 'h-10 w-10',
    };

    return (
      <motion.button
        ref={ref as any}
        disabled={isLoading || disabled}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        whileTap={{ scale: 0.98 }}
        {...props as any}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin-smooth" />
            {loadingText && <span>{loadingText}</span>}
          </div>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
