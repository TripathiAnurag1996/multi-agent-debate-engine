import { gemini } from "@/lib/gemini";

/**
 * Service for quantifying and replicating a user's brand voice.
 * Analyzes past posts to extract tone, structure, and vocabulary markers.
 */
export interface VoiceProfileResult {
  toneScore: number;
  avgSentenceLength: number;
  vocabularyLevel: string;
  storytellingStyle: string;
  emojiFrequency: number;
  signaturePatterns: string[];
  avoidPatterns: string[];
  confidence: number;
}

export class VoiceAnalyzer {
  private static prompt = `
    You are an expert Brand Voice Architect.
    Your task is to analyze a set of sample LinkedIn posts and create a structured Voice Profile.

    ANALYSIS MARKERS:
    - Tone (Casual vs Formal)
    - Average sentence length
    - Vocabulary level (Accessible vs Technical)
    - Storytelling style (Personal vs Analytical)
    - Emoji frequency
    - Signature patterns (e.g., "starts with questions")
    - Avoid patterns (e.g., "corporate jargon")
  `;

  async analyzeSamples(samples: string[]): Promise<VoiceProfileResult> {
    const userMessage = `
      Sample Posts:
      ${samples.map((s, i) => `--- POST ${i + 1} ---\n${s}`).join('\n\n')}

      TASK: Extract a structured voice profile.
      Deliver your response in this JSON format:
      {
        "toneScore": 0.0-1.0, 
        "avgSentenceLength": number,
        "vocabularyLevel": "string",
        "storytellingStyle": "string",
        "emojiFrequency": 0.0-1.0,
        "signaturePatterns": ["string"],
        "avoidPatterns": ["string"],
        "confidence": 0.0-1.0
      }
    `;

    const result = await gemini.generateContent("gemini-2.5-flash", VoiceAnalyzer.prompt, userMessage);
    return typeof result === 'string' ? JSON.parse(result) : result;
  }
}
