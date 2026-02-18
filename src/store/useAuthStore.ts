import { create } from 'zustand';

interface AuthState {
  user: any | null;
  credits: number;
  voiceProfile: any | null;
  isLoading: boolean;
  
  setUser: (user: any) => void;
  setCredits: (credits: number) => void;
  setVoiceProfile: (profile: any) => void;
  setLoading: (loading: boolean) => void;
}

/**
 * Zustand store for user session and credits.
 * Complements NextAuth by providing a reactive global state for UI updates.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  credits: 5,
  voiceProfile: null,
  isLoading: true,

  setUser: (user) => set({ user, isLoading: false }),
  setCredits: (credits) => set({ credits }),
  setVoiceProfile: (voiceProfile) => set({ voiceProfile }),
  setLoading: (isLoading) => set({ isLoading }),
}));
