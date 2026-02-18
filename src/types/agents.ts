export type AgentType = 'Creator' | 'Critic' | 'Engagement' | 'Guardian' | 'BrandVoice';

export interface AgentRoleMeta {
  type: AgentType;
  label: string;
  description: string;
}

export interface VoiceProfile {
  tone: string;
  style: string;
  examples?: string[];
  constraints?: string[];
}

export interface AgentResponse {
  agentName: string;
  content: string;
  confidence: number;
  vote?: 'approve' | 'counter' | 'thinking';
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
