'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, MessageSquare, AlertTriangle, Terminal } from 'lucide-react';
import { usePostStore } from '@/store/usePostStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConsensusRing } from '@/components/ui/ConsensusRing';
import { ConfidenceBar } from '@/components/ui/ConfidenceBar';
import { AgentAvatar } from '@/components/agents/AgentAvatar';
import { NeuralBridge } from '@/components/ui/NeuralBridge';
import { cn, sanitizeAgentContent } from '@/lib/utils';

/**
 * Hook for high-precision neural typewriter effect.
 */
function useTypewriter(text: string, speed: number = 12, onComplete?: () => void) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const indexRef = useRef(0);
  const textRef = useRef(text);
  const onCompleteRef = useRef(onComplete);

  // Sync refs to avoid dependency cycles
  useEffect(() => {
    onCompleteRef.current = onComplete;
    textRef.current = text;
  }, [onComplete, text]);

  useEffect(() => {
    // If text changed radically, reset
    if (textRef.current !== text) {
      setTimeout(() => {
        setDisplayedText('');
        setIsComplete(false);
      }, 0);
      indexRef.current = 0;
      textRef.current = text;
    }

    // Reset or fast-forward logic
    if (speed === 0 || !text || text.trim().length === 0) {
      setTimeout(() => {
        setDisplayedText(text || '');
        setIsComplete(true);
      }, 0);
      indexRef.current = text?.length || 0;
      // Use setImmediate-like behavior to avoid synchronous dispatch
      const timeout = setTimeout(() => onCompleteRef.current?.(), 0);
      return () => clearTimeout(timeout);
    }

    if (indexRef.current >= text.length) {
      setTimeout(() => setIsComplete(true), 0);
      return;
    }

    let timeoutId: NodeJS.Timeout;
    
    const tick = () => {
      if (indexRef.current < textRef.current.length) {
        setDisplayedText(textRef.current.slice(0, indexRef.current + 1));
        indexRef.current++;
        timeoutId = setTimeout(tick, speed);
      } else {
        setIsComplete(true);
        onCompleteRef.current?.();
      }
    };

    timeoutId = setTimeout(tick, speed);
    return () => clearTimeout(timeoutId);
  }, [text, speed]); 

  return { displayedText, isComplete };
}

/**
 * Animated real-time viewer for the multi-agent debate session.
 * Visualizes agent logic and consensus progress with cinematic animations.
 */
export function DebateViewer() {
  const { 
    debateHistory, 
    isGenerating, 
    error, 
    currentRound, 
    consensusScore, 
    generatedPost,
    revealPost 
  } = usePostStore();
  
  // SEQUENCE CONTROL: How many items from narrativeSteps are visible
  const [visibleCount, setVisibleCount] = useState(1);
  const narrativeSteps = debateHistory.filter(s => 
    s.status === 'done' && !['Analysis', 'Critics', 'Finalizer', 'System'].includes(s.agentName)
  );

  // Derived state to avoid cascading renders in useEffect
  const visibleSteps = narrativeSteps.slice(0, visibleCount);

  const containerRef = useRef<HTMLDivElement>(null);
  const feedEndRef = useRef<HTMLDivElement>(null);
  
  // Coordinate tracking for NeuralBridge
  const agentRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [packets] = useState<import('@/components/ui/NeuralBridge').Packet[]>([]);

  // Idempotent reveal increment with "Natural Thinking" delay
  const handleAgentComplete = React.useCallback(() => {
    // 1500ms delay between agents
    setTimeout(() => {
      setVisibleCount(prev => {
        const next = prev + 1;
        
        // GRAND FINALE: If this was the last agent and we're done generating, trigger the 5s finale
        if (next > narrativeSteps.length && !isGenerating && generatedPost) {
          setTimeout(() => {
            revealPost();
          }, 5000);
        }
        
        return next;
      });
    }, 1500);
  }, [narrativeSteps.length, isGenerating, generatedPost, revealPost]);

  // Auto-scroll logic
  useEffect(() => {
    if (feedEndRef.current) feedEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [debateHistory.length]);

  if (!isGenerating && debateHistory.length === 0 && !error) return null;


  const roundLabels = [
    "Research & Strategy",
    "Structural Engineering",
    "Narrative Design",
    "Attention Engineering",
    "Final Compliance"
  ];

  const roundExplanations = [
    "Establishing core messaging and architecture",
    "Harden arguments and flow logic",
    "Voice alignment and stylistic polish",
    "Max engagement and viral triggers",
    "Closing logic and deployment readiness"
  ];

  const agentsList: ('Creator' | 'Critic' | 'Engagement' | 'Guardian' | 'BrandVoice')[] = 
    ['Creator', 'Critic', 'Engagement', 'Guardian', 'BrandVoice'];

  return (
    <div className="relative space-y-6" ref={containerRef}>
      <NeuralBridge activePackets={packets} />

      {/* Protocol Header & Stepper */}
      <Card className={cn(
        "relative border-surface-3 bg-white/40 backdrop-blur-3xl p-8 transition-all duration-1000 z-10 shadow-studio",
        consensusScore >= 75 && "animate-consensus shadow-glow-gold/10"
      )}>
        <div className="flex flex-col gap-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-5">
              <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-linear-to-br from-brand-gold to-brand-teal text-white shadow-sm ring-4 ring-brand-gold/5">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-h2">Debate Protocol v4.5</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-gold animate-pulse" />
                    <span className="text-meta text-text-insight font-bold">Status: {isGenerating ? 'Active Refinement' : 'Completed'}</span>
                  </div>
                  <div className="h-4 w-px bg-surface-3" />
                  <span className="text-meta">Confidence: {consensusScore > 85 ? 'High' : 'Medium'}</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <ConsensusRing score={consensusScore} size="sm" />
              <span className="text-[10px] font-bold text-text-meta uppercase tracking-widest">Alignment Score</span>
            </div>
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-between relative px-4">
            <div className="absolute top-4 left-0 w-full h-px bg-surface-3 -z-10" />
            
            {[1, 2, 3, 4, 5].map((step) => {
              const isFinalStep = step === 5;
              const hasTerminalResult = !isGenerating && !!generatedPost;
              
              // A step is completed if we've passed it, or if the whole process is done and we reached it (or it's the final sign-off)
              const isCompleted = hasTerminalResult 
                ? (step <= currentRound || isFinalStep)
                : (currentRound > step);
                
              const isActive = isGenerating && currentRound === step;
              return (
                <div key={step} className="flex flex-col items-center gap-3 relative max-w-[120px] text-center">
                  <div 
                    className={cn(
                      "h-9 w-9 rounded-full border-2 flex items-center justify-center transition-all duration-500 z-10",
                      isActive ? "border-brand-gold scale-110 shadow-sm" : 
                      isCompleted ? "border-brand-teal/50" : "border-surface-3 bg-base-snow"
                    )}
                    style={{ 
                      backgroundColor: isActive 
                        ? 'color-mix(in srgb, var(--color-brand-gold), white 90%)' 
                        : isCompleted 
                          ? 'color-mix(in srgb, var(--color-brand-teal), white 90%)' 
                          : undefined 
                    }}
                  >
                    {isCompleted ? <Check className="h-4 w-4 text-brand-teal" /> : (
                      <span className={cn("text-xs font-bold", isActive ? "text-brand-gold" : "text-text-disabled")}>
                        {step}
                      </span>
                    )}
                    {isActive && <div className="absolute inset-0 rounded-full border border-brand-gold animate-ping opacity-20" />}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-wider",
                      isActive ? "text-brand-gold" : isCompleted ? "text-brand-teal" : "text-text-tertiary"
                    )}>
                      {roundLabels[step - 1]}
                    </span>
                    <span className={cn(
                      "text-[9px] font-medium leading-tight px-2 h-6 flex items-center justify-center",
                      isActive ? "text-text-secondary" : "text-text-meta"
                    )}>
                      {roundExplanations[step - 1]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Agent Status Bar - Integrated Horizontal */}
          <div className="pt-8 border-t border-surface-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
              <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest opacity-60">Neural Activity Spectrum</span>
              <div className="flex flex-wrap items-center gap-6">
                {agentsList.map((agent) => {
                  const agentStep = debateHistory.findLast(h => h.agentName === agent);
                  const isCurrentRound = agentStep?.round === currentRound;
                  const data = agentStep?.data;
                  const voteStatus = (data && typeof data === 'object' && !Array.isArray(data) && 'vote' in data && data.vote);
                  
                  const status = isCurrentRound 
                    ? (voteStatus || 'active') 
                    : (agentStep ? 'done' : 'pending');
                  
                  return (
                    <div key={agent} className="flex items-center gap-2.5 group">
                      <div className={cn(
                        "h-2 w-2 rounded-full shadow-sm transition-all duration-500",
                        status === 'approve' ? "bg-brand-teal shadow-glow-teal/20" :
                        status === 'counter' ? "bg-error" :
                        status === 'done' ? "bg-brand-teal/40" :
                        status === 'active' ? "bg-brand-gold animate-pulse shadow-glow-gold/20" : "bg-surface-4"
                      )} />
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-tight transition-colors",
                        status === 'active' ? "text-brand-gold" : "text-text-tertiary"
                      )}>
                        {agent}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="max-w-4xl mx-auto space-y-6 z-10">
        {/* Main Feed */}
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {isGenerating && visibleSteps.length === 0 && (
              <motion.div
                key="warmup"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <NeuralLogs />
                <ExpertSkeleton />
              </motion.div>
            )}
            {visibleSteps.map((entry, idx) => (
              <DebateCard 
                key={`${entry.agentName}-${entry.round}-${idx}`} 
                entry={entry} 
                isLatest={idx === visibleSteps.length - 1} 
                onRef={(el) => {
                  if (el) agentRefs.current.set(entry.agentName, el);
                }}
                onComplete={handleAgentComplete}
              />
            ))}
          </AnimatePresence>
          <div ref={feedEndRef} />
          
          {/* Skip Button: Appears if we are done generating but still animating the UI */}
          {(!isGenerating && !!generatedPost && visibleCount < narrativeSteps.length) && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center pt-4"
            >
              <button 
                onClick={() => setVisibleCount(narrativeSteps.length)}
                className="text-xs font-bold text-text-tertiary hover:text-brand-gold uppercase tracking-widest transition-colors flex items-center gap-2"
              >
                Skip reveal animations
                <Check className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-error/10 border border-error/20 flex items-center gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-error" />
          <p className="text-sm font-medium text-error">{error}</p>
        </motion.div>
      )}
    </div>
  );
}

/**
 * Individual debate entry card with typewriter and tension effects.
 */
function DebateCard({ 
  entry, 
  isLatest, 
  onRef,
  onComplete
}: { 
  entry: import('@/types/agents').DebateStep; 
  isLatest: boolean; 
  onRef?: (el: HTMLDivElement | null) => void;
  onComplete?: () => void;
}) {
  const data = entry.data;
  const content = sanitizeAgentContent((() => {
    if (typeof data === 'string') return data;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      // Priority 1: Direct content property
      if ('content' in data && data.content) return String(data.content);
      // Priority 2: Direct analysis property (for Experts)
      if ('analysis' in data && data.analysis) return String(data.analysis);
      // Priority 3: Casted analysis property
      const d = data as Record<string, string | number | undefined>;
      return (d.analysis as string) || (d.text as string) || (d.post as string) || "";
    }
    return "";
  })());
  
  const { displayedText, isComplete } = useTypewriter(content, isLatest ? 12 : 0, onComplete);

  
  const isCreator = entry.agentName === 'Creator';
  const vote = data && typeof data === 'object' && !Array.isArray(data) && 'vote' in data ? data.vote : undefined;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn(
        "glass-card p-5 space-y-4 relative overflow-hidden",
        vote === 'counter' && "animate-tension",
        vote === 'counter' && entry.agentName === 'Guardian' && "after:absolute after:inset-0 after:bg-error/5 after:animate-pulse pointer-events-none"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4" ref={onRef}>
          <AgentAvatar 
            agent={entry.agentName as import('@/types/agents').AgentType} 
            state={isLatest && !isComplete ? 'thinking' : 
                   vote === 'approve' ? 'approved' : 
                   vote === 'counter' ? 'rejected' : 'idle'} 
            size="xs" 
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-display font-black text-brand-charcoal tracking-tight capitalize">{entry.agentName}</span>
              <span className="text-[10px] font-mono text-text-meta bg-surface-3/30 px-1.5 py-0.5 rounded leading-none">R{entry.round}</span>
            </div>
            <div className="flex gap-2.5 mt-0.5">
              {data && typeof data === 'object' && !Array.isArray(data) && 'confidence' in data && data.confidence && (
                <ConfidenceBar value={data.confidence} className="w-24" />
              )}
            </div>
          </div>
        </div>
        {vote && (
          <Badge 
            variant={vote === 'revise' ? 'warning' : vote === 'block' ? 'error' : (vote as "outline")} 
            className="h-5 px-3"
          >
            {vote === 'approve' ? 'Approved' : vote === 'revise' ? 'Revision' : vote === 'block' ? 'Blocked' : 'Thinking'}
          </Badge>
        )}
      </div>

      <div className={cn(
        "relative text-[15px] leading-relaxed text-text-secondary whitespace-pre-wrap min-h-[1.5rem]",
        isCreator ? "bg-base-snow p-6 rounded-xl border border-surface-3 shadow-inner" : "agent-quote",
      )}>
        {/* Layered Layout: Reserves space and layers typewriter */}
        <div className="grid">
          {/* Ghost Layer: Defines the height/width of the container */}
          <div className="invisible [grid-area:1/1] h-auto pointer-events-none select-none" aria-hidden="true">
            {content}
          </div>
          
          {/* Typewriter Layer: Reveals the text */}
          <div className={cn(
            "[grid-area:1/1] h-auto overflow-visible",
            isLatest && !isComplete && "typewriter-cursor"
          )}>
            {displayedText}
          </div>
        </div>
      </div>

      {/* Delayed animations for additional details */}
      <AnimatePresence>
        {(isComplete || !isLatest) && data && typeof data === 'object' && !Array.isArray(data) && 'suggestions' in data && data.suggestions && data.suggestions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="flex flex-wrap gap-2 pt-2"
          >
            {data.suggestions.map((s: string | { what?: string; why?: string; text?: string }, i: number) => {
              // Safety check: extract string from potential objects
              let text = "";
              if (typeof s === 'string') text = s;
              else if (s && typeof s === 'object') {
                if ('what' in s && 'why' in s) text = `${s.what} - ${s.why}`;
                else if ('text' in s) text = String(s.text);
              }

              if (!text) return null;

              return (
                <span 
                  key={i} 
                  className="text-[10px] font-bold text-text-insight bg-brand-gold/5 px-2.5 py-1 rounded-md border border-brand-gold/20"
                >
                  + {text}
                </span>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
/**
 * Simulated live status logs to show during initial agent processing.
 */
function NeuralLogs() {
  const phrases = [
    "Initializing Creator Ensemble...",
    "Analyzing target audience resonance...",
    "Decoupling core intent from brief...",
    "Scoping narrative architecture...",
    "Allocating neural resources...",
    "Establishing baseline brand voice...",
    "Synchronizing logic gates..."
  ];
  
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % phrases.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [phrases.length]);

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-brand-primary/3 border border-brand-primary/10">
      <Terminal className="h-3.5 w-3.5 text-brand-primary animate-pulse" />
      <AnimatePresence mode="wait">
        <motion.span 
          key={index}
          initial={{ opacity: 0, x: 5 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -5 }}
          className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-primary/70"
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/**
 * Pulse skeleton for the first agent card.
 */
function ExpertSkeleton() {
  return (
    <div className="glass-card p-5 space-y-5 relative overflow-hidden opacity-60">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-surface-3 animate-pulse" />
        <div className="space-y-2">
          <div className="h-4 w-24 bg-surface-3 rounded animate-pulse" />
          <div className="h-3 w-16 bg-surface-3 rounded animate-pulse opacity-50" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full bg-surface-3 rounded animate-pulse" />
        <div className="h-4 w-[90%] bg-surface-3 rounded animate-pulse" />
        <div className="h-4 w-[40%] bg-surface-3 rounded animate-pulse" />
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer" />
    </div>
  );
}
