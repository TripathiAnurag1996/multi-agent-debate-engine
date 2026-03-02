'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, HelpCircle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENT_ROLES, AgentType, AnalysisResponse } from '@/types/agents';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AgentInsightDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  agentType: AgentType | null;
  data: AnalysisResponse | null;
}

export function AgentInsightDrawer({ isOpen, onClose, agentType, data }: AgentInsightDrawerProps) {
  if (!agentType) return null;
  
  const role = AGENT_ROLES[agentType];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div 
              className="p-6 border-b flex items-center justify-between"
              style={{ borderLeft: `4px solid ${role.color}` }}
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-widest uppercase text-text-insight">Agent Insight</span>
                  <h2 className="text-xl font-black text-brand-charcoal">{role.label}</h2>
                </div>
              </div>
              <Button variant="outline" size="icon" onClick={onClose} className="rounded-full">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Analysis Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-tight text-text-secondary">Rationalization</h3>
                  {data?.vote && (
                    <Badge 
                      variant={data.vote === 'approve' ? 'outline' : data.vote === 'block' ? 'outline' : 'outline'}
                      className={cn(
                        "font-bold",
                        data.vote === 'approve' && "text-green-600 border-green-200 bg-green-50",
                        data.vote === 'revise' && "text-text-insight border-amber-200 bg-amber-50",
                        data.vote === 'block' && "text-red-600 border-red-200 bg-red-50"
                      )}
                    >
                      {data.vote.toUpperCase()}
                    </Badge>
                  )}
                </div>
                <div className="p-4 rounded-xl bg-surface-1 border border-surface-2 text-sm leading-relaxed text-text-primary">
                  {data?.analysis || "Waiting for agent reasoning..."}
                </div>
              </section>

              {/* Suggestions Section */}
              {data?.suggestions && data.suggestions.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-tight text-text-secondary">Key Suggestions</h3>
                  <div className="space-y-3">
                    {data.suggestions.map((suggestion, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex gap-3 p-4 rounded-xl border border-surface-2 hover:border-brand-gold/30 transition-colors"
                      >
                        <div className="mt-0.5 text-brand-gold">
                            <Zap className="h-4 w-4 fill-current" />
                        </div>
                        <p className="text-sm text-text-secondary">{suggestion}</p>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {/* Confidence Metric */}
              <section className="pt-4 border-t border-surface-2">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-text-tertiary">CONFIDENCE RATING</span>
                    <span className="text-xs font-black text-text-insight">{(data?.confidence || 0) * 100}%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(data?.confidence || 0) * 100}%` }}
                        className="h-full bg-brand-gold"
                    />
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="p-6 bg-surface-1 border-t space-y-4">
              <div className="flex items-center gap-2 text-[10px] text-text-tertiary">
                <ShieldAlert className="h-3 w-3" />
                <span>PART OF THE COLLABORATIVE INTELLIGENCE ENSEMBLE</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ShieldAlert({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
        </svg>
    )
}
