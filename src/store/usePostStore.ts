import { create } from 'zustand';
import { DebateStep } from '@/types/agents';

interface PostState {
  // Current Generation
  isGenerating: boolean;
  currentStep: DebateStep | null;
  debateHistory: DebateStep[];
  executionLogs: string[];
  currentRound: number;
  consensusScore: number;
  generatedPost: import('@/types/agents').DebateStepData | null;
  isRevealed: boolean;
  error: string | null;

  // Actions
  startGeneration: (brief: string, options: { audience?: string; tone?: string; voiceProfile?: import('@/types/agents').VoiceProfile }) => Promise<void>;
  resetGeneration: () => void;
  setStep: (step: DebateStep) => void;
  revealPost: () => void;
}

/**
 * Zustand store for managing the post generation lifecycle.
 * Handles SSE event accumulation and UI state for the debate viewer.
 */
export const usePostStore = create<PostState>((set, get) => ({
  isGenerating: false,
  currentStep: null,
  debateHistory: [],
  executionLogs: [],
  currentRound: 1,
  consensusScore: 0,
  generatedPost: null,
  isRevealed: false,
  error: null,

  resetGeneration: () => set({
    isGenerating: false,
    currentStep: null,
    debateHistory: [],
    executionLogs: [],
    currentRound: 1,
    consensusScore: 0,
    generatedPost: null,
    isRevealed: false,
    error: null
  }),

  revealPost: () => set({ isRevealed: true }),

  setStep: (step) => set((state) => {
    if (step.status === 'log') {
      return {
        executionLogs: [...state.executionLogs, `[${new Date().toLocaleTimeString()}] ${step.message}`].slice(-50)
      };
    }
    
    // Extract consensus if provided in Analysis step
    const consensusUpdate = step.agentName === 'Analysis' && step.message 
      ? { consensusScore: parseInt(step.message) } 
      : {};

    // Deduplicate: same agent, same round, same status, same data? skip.
    const isDuplicate = state.debateHistory.some(h => 
      h.agentName === step.agentName && 
      h.round === step.round && 
      h.status === step.status &&
      JSON.stringify(h.data) === JSON.stringify(step.data)
    );

    return {
      currentStep: step,
      currentRound: step.round || state.currentRound,
      debateHistory: isDuplicate ? state.debateHistory : [...state.debateHistory, step],
      ...consensusUpdate
    };
  }),

  startGeneration: async (brief, options) => {
    // Prevent concurrent runs that cause "regeneration" visual bugs
    if (get().isGenerating) return;

    get().resetGeneration();
    set({ isGenerating: true });

    try {
      const response = await fetch('/api/posts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief, ...options }),
      });

      if (!response.ok) throw new Error('Failed to start generation');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No readable stream');

      const decoder = new TextDecoder();
      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last partial line in the buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue;
          
          try {
            const step: DebateStep = JSON.parse(trimmedLine.slice(6));
            
            if ((step.agentName === 'System' || step.agentName === 'Finalizer') && step.status === 'done') {
              set({ 
                generatedPost: step.data, 
                isGenerating: false,
                currentRound: 5, // Force final round visual on success
                consensusScore: Math.max(get().consensusScore, 98) // Ensure score reflects completion
              });
            } else if (step.status === 'error') {
              set({ error: String(step.data), isGenerating: false });
            } else {
              get().setStep(step);
            }
          } catch (e) {
            console.error('Failed to parse SSE line:', line, e);
          }
        }
      }
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : String(err), isGenerating: false });
    }
  }
}));
