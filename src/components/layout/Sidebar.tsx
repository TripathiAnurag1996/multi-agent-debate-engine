'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PenSquare, 
  Library, 
  Sparkles, 
  Settings, 
  LogOut,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Generate Post', icon: PenSquare, href: '/generate', hasNotification: true },
  { label: 'Post Library', icon: Library, href: '/posts' },
  { label: 'Voice Training', icon: Sparkles, href: '/settings/voice-training' },
];

/**
 * Premium Sidebar for the Consensus application.
 * Supports collapsed state and reflects active routes with precise design tokens.
 */
export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  // Mock user for UI display
  const user = {
    name: 'Anurag S.',
    email: 'anurag@xenriq.com'
  };

  return (
    <aside 
      className={cn(
        "relative flex flex-col border-r border-surface-3 bg-white/40 backdrop-blur-3xl transition-[width] duration-250 ease-in-out z-40",
        isCollapsed ? "w-14" : "w-56"
      )}
    >
      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2.5 pt-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center rounded-xl p-2.5 text-sm font-medium transition-all",
                isCollapsed ? "justify-center" : "gap-3",
                isActive 
                  ? "bg-brand-primary/10 text-brand-primary border-l-2 border-brand-primary" 
                  : "text-text-secondary hover:bg-black/5 hover:text-text-primary"
              )}
            >
              <item.icon 
                className={cn(
                  "h-[22px] w-[22px] shrink-0", 
                  isActive ? "text-brand-primary" : "text-text-secondary group-hover:text-text-primary"
                )} 
              />
              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="truncate ml-3"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              
              {!isCollapsed && item.hasNotification && (
                <div 
                  className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-teal" 
                  aria-label="New"
                />
              )}
              {isCollapsed && isActive && (
                <div className="absolute left-0 h-8 w-1 bg-brand-primary rounded-r-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Section / Footer */}
      <div className="border-t border-surface-3 p-4 mt-auto">
        <div className={cn(
          "flex items-center gap-3",
          isCollapsed ? "justify-center" : ""
        )}>
          <div className="h-8 w-8 shrink-0 rounded-full bg-linear-to-br from-brand-gold to-brand-teal flex items-center justify-center text-xs font-bold text-white uppercase font-display">
            {user.name[0]}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-medium text-text-primary truncate font-body">{user.name}</span>
              <span className="text-[12px] text-text-secondary truncate">{user.email}</span>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <div className="mt-4 space-y-1">
             <Link
              href="/settings"
              className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-xs font-medium text-text-secondary hover:bg-black/5 hover:text-text-primary transition-all"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </Link>
            <button className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-xs font-medium text-text-secondary hover:bg-error-bg/20 hover:text-error transition-all">
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-[72px] flex h-6 w-6 items-center justify-center rounded-full border border-surface-3 bg-white text-text-secondary hover:text-brand-primary hover:border-brand-primary/30 transition-all shadow-sm z-50"
        aria-expanded={!isCollapsed}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <ChevronLeft className={cn("h-3 w-3 transition-transform duration-300", isCollapsed && "rotate-180")} />
      </button>
    </aside>
  );
}
