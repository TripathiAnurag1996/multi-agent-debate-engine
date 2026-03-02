export type AgentType = 'Creator' | 'Critic' | 'Engagement' | 'Guardian' | 'BrandVoice';

export interface AgentRoleMeta {
  type: AgentType;
  label: string;
  description: string;
}

export interface VoiceProfile {
  toneScore?: number;
  avgSentenceLength?: number;
  vocabularyLevel?: string;
  storytellingStyle?: string;
  emojiFrequency?: number;
  signaturePatterns?: string[];
  avoidPatterns?: string[];
  confidence?: number;
  
  // Legacy fields if needed
  tone?: string;
  style?: string;
}

export interface AgentResponse {
  agentName: string;
  content: string;
  confidence: number;
  vote?: 'approve' | 'revise' | 'block' | 'counter' | 'thinking';
  suggestions?: string[];
}

export interface AnalysisResponse extends AgentResponse {
  analysis: string;
}

export type DebateStepData = 
  | string 
  | AgentResponse 
  | AnalysisResponse 
  | AnalysisResponse[]
  | { vote?: 'approve' | 'counter' | 'thinking'; content?: string; analysis?: string; confidence?: number; suggestions?: string[] }
  | null;

export interface DebateStep {
  agentName: AgentType | 'Analysis' | 'Finalizer' | 'System';
  status: 'thinking' | 'done' | 'error' | 'log';
  round?: number;
  data?: DebateStepData;
  message?: string; // For real-time logs
}

export const AGENT_ROLES: Record<AgentType, { type: AgentType; label: string; description: string; color: string }> = {
  Creator: {
    type: 'Creator',
    label: 'Creative',
    description: 'Generates high-quality initial drafts and integrates expert feedback.',
    color: '#005696'
  },
  Critic: {
    type: 'Critic',
    label: 'Critic',
    description: 'Performs logical audits, identifies weaknesses, and ensures credibility.',
    color: '#d32f2f'
  },
  Engagement: {
    type: 'Engagement',
    label: 'Audience',
    description: 'Optimizes content for maximum resonance and engagement potential.',
    color: '#2e7d32'
  },
  Guardian: {
    type: 'Guardian',
    label: 'Logic',
    description: 'Ensures structural hardening, narrative coherence, and professional risk mitigation.',
    color: '#e8b84b'
  },
  BrandVoice: {
    type: 'BrandVoice',
    label: 'Precision',
    description: 'Hardens claims and ensures accuracy, clarity, and brand alignment.',
    color: '#3a9d95'
  }
};
