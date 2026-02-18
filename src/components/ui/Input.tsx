import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
  leftIcon?: React.ReactNode;
}

/**
 * Styled Input component with glassmorphism support and validation states.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, label, leftIcon, ...props }, ref) => {
    return (
      <div className={cn("w-full space-y-1.5", className)}>
        {label && (
          <label className="text-meta ml-1">
            {label}
          </label>
        )}
        <div className="relative group">
          {leftIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-disabled group-focus-within:text-brand-gold transition-colors">
              {leftIcon}
            </div>
          )}
          <input
            type={type}
            className={cn(
              "flex h-11 w-full rounded-xl border border-surface-3 bg-base-snow px-4 py-2 text-sm text-text-primary transition-all",
              "placeholder:text-text-disabled focus:outline-none focus:ring-4 focus:ring-brand-gold/10 focus:border-brand-gold/40",
              "disabled:cursor-not-allowed disabled:opacity-50 shadow-inner",
              leftIcon && "pl-11",
              error && "border-error/50 focus:ring-error/10 focus:border-error/50",
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="text-[11px] font-medium text-error ml-1 mt-1 animate-in fade-in slide-in-from-top-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
