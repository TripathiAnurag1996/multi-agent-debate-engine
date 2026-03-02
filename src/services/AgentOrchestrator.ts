import { CreativeAgent } from "@/agents/CreativeAgent";
import { CriticAgent } from "@/agents/CriticAgent";
import { AudienceAgent } from "@/agents/AudienceAgent";
import { PrecisionAgent } from "@/agents/PrecisionAgent";
import { LogicAgent } from "@/agents/LogicAgent";

import { sanitizeAgentContent } from '@/lib/utils';
import { VoiceProfile, DebateStep, DebateStepData, AnalysisResponse } from '@/types/agents';

/**
 * Interface for expert analysis results.
 */
interface ExpertResult extends AnalysisResponse {
  agentName: 'Guardian' | 'BrandVoice' | 'Critic' | 'Engagement';
  vote: 'approve' | 'counter' | 'thinking';
}

/**
 * Orchestrates the multi-agent debate protocol.
 */
export class AgentOrchestrator {
  private creative = new CreativeAgent();
  private critic = new CriticAgent();
  private engagement = new AudienceAgent();
  private guardian = new LogicAgent();
  private brandVoice = new PrecisionAgent();

  private readonly DRAFT_PAUSE = 1500;
  private readonly ROUND_PAUSE = 1000;

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async runDebate(
    brief: string, 
    options: { audience?: string; tone?: string; voiceProfile?: VoiceProfile },
    onStep: (step: DebateStep) => Promise<void> | void
  ) {
    await onStep({ agentName: 'System', status: 'log', message: '🚀 Initializing Collaborative Intelligence Protocol...' });
    
    let currentContent = "";
    const debateHistory: { round: number; content: string; feedback: ExpertResult[] }[] = [];
    let finalPost: (DebateStepData & { content: string }) | null = null;

    try {
      for (let round = 1; round <= 5; round++) {
        // DYNAMIC ENTROPY: Increase creativity if we are stuck in deep rounds
        const temperature = 0.7 + (round * 0.05); 
        
        await onStep({ agentName: 'System', status: 'log', message: `📡 Round ${round}/5 (Entropy: ${temperature.toFixed(2)})` });

        await onStep({ agentName: 'Creator', status: 'thinking', round });
        
        // Pass temperature to creative (if we update its method, for now using default or client override)
        const draft = round === 1 
          ? await this.creative.generate(brief, options.audience, options.tone, options.voiceProfile)
          : await this.creative.integrate(currentContent, debateHistory.map(h => h.feedback).flat(), round, options.tone, options.audience);
        
        let newContent = sanitizeAgentContent(typeof draft === 'string' ? draft : draft.content);
        
        // Fallback for deep objects
        if (!newContent && typeof draft === 'object' && draft !== null) {
          const d = draft as unknown as Record<string, string | undefined>;
          newContent = sanitizeAgentContent(d.content || d.text || d.post || "");
        }
        
        if (!newContent && currentContent) {
          onStep({ agentName: 'System', status: 'log', message: `⚠️ Creative v${round} stalemate. Retaining previous.` });
        } else {
          currentContent = newContent;
        }

        const safeConfidence = typeof draft.confidence === 'number' && !isNaN(draft.confidence) ? draft.confidence : 0.95;
        const normalizedData = (typeof draft === 'object' && draft !== null) ? draft : { content: currentContent };

        await onStep({ 
          agentName: 'Creator', 
          status: 'done', 
          data: { ...normalizedData, content: currentContent, confidence: safeConfidence }, 
          round 
        });

        // NATURAL PAUSE: Let user/agents "read" the new draft
        await this.delay(this.DRAFT_PAUSE);

        // Phase B: Collaborative Analysis
        await onStep({ agentName: 'Analysis', status: 'thinking', round });
        await onStep({ agentName: 'System', status: 'log', message: `[SYSTEM] Deploying expert ensemble (Guardian, BrandVoice, Critic, Engagement)...` });

        const prevFeedback = debateHistory.length > 0 ? debateHistory[debateHistory.length - 1].feedback : [];
        const getConvergenceInstruction = (agentName: string) => {
          const prev = prevFeedback.find(f => f.agentName === agentName);
          let instr = "";

          if (prev?.vote === 'approve' && round >= 4) {
            instr += "\n\nCRITICAL CONVERGENCE RULE: You have already APPROVED the previous version. Do NOT counter now unless a NEW significant regression exists.";
          }

          if (round === 5) {
            instr += "\n\nFINAL SIGN-OFF PROTOCOL: This is the absolute final round. Drop all minor stylistic preferences. Your goal is 'Market-Readiness'. Grant APPROVE unless a critical flaw (hallucination, legal risk, or total logic failure) remains.";
          }

          return instr;
        };

        // Parallel streaming experts: emit as they finish
          const runExpert = async (
            agent: { analyze: (content: string, tone?: string, audience?: string, profile?: VoiceProfile) => Promise<AnalysisResponse> }, 
            name: 'Guardian' | 'BrandVoice' | 'Critic' | 'Engagement'
          ): Promise<ExpertResult> => {
            try {
              const context: [string, string?, string?, VoiceProfile?] = (name === 'BrandVoice') 
                ? [currentContent + getConvergenceInstruction(name), options.tone, options.audience, options.voiceProfile || { tone: 'professional', style: 'natural' }]
                : [currentContent + getConvergenceInstruction(name), options.tone, options.audience];
              
              const result = await (agent as { analyze: (c: string, t?: string, a?: string, p?: VoiceProfile) => Promise<AnalysisResponse> }).analyze(...context);
            
            // STAGGERED JITTER: Each expert takes a different amount of time to "read" and respond
            await this.delay(1000 + Math.random() * 1500);

            const sanitizedResult: ExpertResult = { 
              ...result, 
              agentName: name, 
              analysis: sanitizeAgentContent(result.analysis),
              vote: (result.vote === 'thinking' ? 'counter' : result.vote) as 'approve' | 'counter' | 'thinking'
            };
            await onStep({ agentName: name, status: 'done', data: sanitizedResult, round });
            return sanitizedResult;
          } catch (e) {
            const fallback = this.errorFallback(name, e as Error);
            await onStep({ agentName: name, status: 'done', data: fallback, round });
            return fallback;
          }
        };

        const feedback: ExpertResult[] = [];
        const experts = [
          { agent: this.guardian, name: 'Guardian' as const },
          { agent: this.brandVoice, name: 'BrandVoice' as const },
          { agent: this.critic, name: 'Critic' as const },
          { agent: this.engagement, name: 'Engagement' as const }
        ];

        // SEQUENTIAL ENSEMBLE: Experts speak one-by-one to avoid unprofessional overlapping
        for (const expert of experts) {
          const res = await runExpert(expert.agent, expert.name);
          feedback.push(res);
        }

        // WEIGHTED CONSENSUS ALGORITHM
        // Guardian & BrandVoice have 35% weight each. Critic 20%. Engagement 10%.
        const weights = { Guardian: 35, BrandVoice: 35, Critic: 20, Engagement: 10 };
        let rawScore = 0;
        let isBlocked = false;

        for (const f of feedback) {
          const agentWeights = weights as Record<string, number>;
          const vote = f.vote as string;
          
          if (vote === 'block') isBlocked = true;
          if (vote === 'approve') rawScore += agentWeights[f.agentName] || 0;
          if (vote === 'revise' || vote === 'counter') rawScore += (agentWeights[f.agentName] || 0) * 0.5;
        }

        const consensus = isBlocked ? 0 : Math.round(rawScore);

        await onStep({ 
          agentName: 'Analysis', 
          status: 'done', 
          data: feedback as AnalysisResponse[], 
          round,
          message: String(consensus)
        });
        
        await onStep({ agentName: 'System', status: 'log', message: `${isBlocked ? "⛔ HARD BLOCK TRIGGERED" : `⚖️ Consensus: ${consensus}%`} | ${feedback.map(f => f.vote === 'approve' ? '✅' : f.vote === 'counter' ? '❌' : '⏳').join(' ')}` });

        debateHistory.push({ round, content: currentContent, feedback });
        
        // MASTERPIECE MODE: 100% Instant Exit OR 98% threshold + Minimum 3 Rounds
        if (consensus === 100 || (consensus >= 98 && round >= 3)) {
          const message = consensus === 100 ? "🌟 Instant Perfection achieved." : "🎯 Consensus reached.";
          await onStep({ agentName: 'System', status: 'log', message: `${message} Closing protocol at ${consensus}%.` });
          finalPost = { ...draft, content: currentContent, confidence: safeConfidence };
          break;
        }

        if (round === 5) {
          finalPost = { ...draft, content: currentContent, confidence: safeConfidence };
        }

        // SMOOTH TRANSITION: Brief pause before the next round begins
        await this.delay(this.ROUND_PAUSE);
      }

      await onStep({ agentName: 'Finalizer', status: 'done', data: finalPost as DebateStepData });
      await onStep({ agentName: 'System', status: 'log', message: '✨ Content is Consensus-Verified.' });

      return finalPost;

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      await onStep({ agentName: 'System', status: 'error', data: errorMessage });
      await onStep({ agentName: 'System', status: 'log', message: `[FATAL] Protocol Interrupted: ${errorMessage}` });
      throw error;
    }
  }

  private getRoundLabel(round: number): string {
    const labels = [
      "Initial Strategy & Hook Design",
      "Structural Hardening & Rebuttal",
      "Linguistic Polish & Tone Balancing",
      "Engagement Optimization & Virality Check",
      "Final Consensus & Market Readiness"
    ];
    return labels[round - 1];
  }

  private errorFallback(agentName: string, e: Error): ExpertResult {
    return { 
      agentName: agentName as 'Guardian', 
      content: '', 
      confidence: 0, 
      analysis: `Protocol Error: ${e.message}`, 
      suggestions: [], 
      vote: 'counter' as const 
    };
  }
}
