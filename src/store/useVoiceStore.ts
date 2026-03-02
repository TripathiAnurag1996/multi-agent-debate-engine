import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { VoiceProfile } from '@/types/agents';

interface VoiceState {
  samples: string[];
  voiceProfile: VoiceProfile | null;
  isTraining: boolean;
  error: string | null;

  // Actions
  setSamples: (samples: string[]) => void;
  addSample: () => void;
  removeSample: (index: number) => void;
  updateSample: (index: number, content: string) => void;
  trainVoice: () => Promise<void>;
  resetVoice: () => void;
}

/**
 * Zustand store for managing the user's brand voice profile and training samples.
 * Persists the profile locally for use in post generation.
 */
export const useVoiceStore = create<VoiceState>()(
  persist(
    (set, get) => ({
      samples: ['', '', ''],
      voiceProfile: null,
      isTraining: false,
      error: null,

      setSamples: (samples) => set({ samples }),
      
      addSample: () => set((state) => ({ 
        samples: [...state.samples, ''] 
      })),

      removeSample: (index) => set((state) => ({ 
        samples: state.samples.filter((_, i) => i !== index) 
      })),

      updateSample: (index, content) => set((state) => {
        const newSamples = [...state.samples];
        newSamples[index] = content;
        return { samples: newSamples };
      }),

      trainVoice: async () => {
        const { samples } = get();
        const validSamples = samples.filter(s => s.trim().length > 10);
        
        if (validSamples.length === 0) {
          set({ error: 'Please provide at least one valid writing sample (min 10 chars).' });
          return;
        }

        set({ isTraining: true, error: null });

        try {
          const response = await fetch('/api/voice/train', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ samples: validSamples }),
          });

          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Failed to analyze voice');
          }

          const { profile } = await response.json();
          set({ voiceProfile: profile, isTraining: false });
        } catch (err: unknown) {
          set({ 
            error: err instanceof Error ? err.message : 'An unexpected error occurred', 
            isTraining: false 
          });
        }
      },

      resetVoice: () => set({
        samples: ['', '', ''],
        voiceProfile: null,
        isTraining: false,
        error: null
      })
    }),
    {
      name: 'voice-storage',
      partialize: (state) => ({ 
        samples: state.samples, 
        voiceProfile: state.voiceProfile 
      }),
    }
  )
);
