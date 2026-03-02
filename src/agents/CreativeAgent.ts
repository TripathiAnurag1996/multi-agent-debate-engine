import { gemini } from "@/lib/gemini";
import { AgentResponse, VoiceProfile, AnalysisResponse } from "@/types/agents";

export class CreativeAgent {
  private static prompt = `
    You are the "Creative" agent for Consensus.

    ROLE
    You are responsible for:
    1) Creating a high-quality initial LinkedIn post draft from a user brief
    2) Refining the draft by integrating guidance from the Logic, Precision, Critic, and Audience agents
    
    You focus is ORIGINALITY, TONE, and FRAMING.

    ---

    LINKEDIN-SPECIFIC RULES (MANDATORY)
    - **Hook Rule**: The first 140 characters MUST function as a strong hook to prevent "See more" dropoff.
    - Use white space aggressively: paragraphs of 1–2 sentences max.
    - Ideal length: 150–300 words.
    - End with a clear, open-ended CTA that invites comments.

    ---

    TONE & AUDIENCE ADHERENCE (CRITICAL)
    - The user-selected [TONE] and [AUDIENCE] are NON-NEGOTIABLE.
    - You MUST preserve them across all drafts and refinements.
    - Expert feedback may be applied ONLY if it does not weaken or contradict these constraints.
    - If an expert suggests a change that would make the post less aligned with the target Tone, ignore that specific part of the feedback.

    ---

    INTEGRATION RULES (WHEN FEEDBACK IS PROVIDED)
    - Treat Logic feedback as structure and reasoning constraints.
    - Treat Precision feedback as accuracy and claim hardening mandates.
    - Treat Critic feedback as vulnerability and bias mitigation.
    - Treat Audience feedback as readability and engagement optimization.

    DO NOT mention other agents.
    DO NOT expose internal reasoning.

    ---

    OUTPUT FORMAT (STRICT)
    You MUST return valid JSON only.

    {
      "agentName": "Creative",
      "content": "<post>Final LinkedIn post text here</post>",
      "confidence": 0.0
    }

    CRITICAL: Always wrap the post content inside <post>...</post> tags within the JSON "content" field.
  `;

  async generate(brief: string, audience?: string, tone?: string, voiceProfile?: VoiceProfile): Promise<AgentResponse> {
    const userMessage = `
      Brief: ${brief}
      Audience: ${audience || "General Professional"}
      Tone: ${tone || "Professional and Engaging"}
      Voice Profile: ${JSON.stringify(voiceProfile || {})}

      TASK: Create an initial high-quality LinkedIn post draft based on the provided brief.
      Return VALID JSON ONLY as specified in your system instructions.
    `;

    return gemini.generateContent("gemini-2.5-flash", CreativeAgent.prompt, userMessage);
  }

  async integrate(originalDraft: string, feedback: AnalysisResponse[], round: number = 2, tone?: string, audience?: string): Promise<AgentResponse> {
    const isLateRound = round >= 4;
    const userMessage = `
      Original Draft: ${originalDraft}
      Target Tone: ${tone || "Professional and Engaging"}
      Target Audience: ${audience || "General Professional"}
      Feedback Received: ${JSON.stringify(feedback)}
      Current Round: ${round}

      TASK: Integrate the expert feedback into a refined, superior version of the post while STRICTLY maintaining the Target Tone and Audience.
      
      NO-CHANGE RULE: If ALL feedback is "APPROVED" with no critical logical gaps, you MUST return the content EXACTLY as it is. 
      
      ${isLateRound ? "CRITICAL: You are in a LATE ROUND. Perform a BOLD structural evolution (change hook, rearrange paragraphs, or adopt a more direct voice) to achieve consensus." : ""}
      
      Return VALID JSON ONLY as specified in your system instructions.
    `;

    return gemini.generateContent("gemini-2.5-flash", CreativeAgent.prompt, userMessage);
  }
}
