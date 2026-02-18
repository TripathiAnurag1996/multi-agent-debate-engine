/**
 * Gemini API Client Wrapper
 * 
 * Handles authentication, streaming, and error normalization for the 
 * Google Generative AI (Gemini 2.5 Flash).
 */
export class GeminiClient {
  private apiKey: string;
  private baseUrl = "https://generativelanguage.googleapis.com/v1beta/models";

  constructor(apiKey: string) {
    if (!apiKey) throw new Error("GEMINI_API_KEY is required");
    this.apiKey = apiKey;
  }

  /**
   * Simple chat completion (non-streaming)
   */
  async generateContent(
    model: string = "gemini-2.5-flash",
    systemPrompt: string,
    userPrompt: string,
    temperature: number = 0.7
  ): Promise<any> {
    const url = `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: temperature,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4096, // Increased for long-form LinkedIn narratives
          responseMimeType: "application/json",
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    // NUCLEAR FIX: Join all response parts to prevent truncation of long drafts
    const parts = data.candidates?.[0]?.content?.parts || [];
    let text = parts.map((p: any) => p.text).join("").trim();
    
    // Clean up potential markdown code blocks
    if (text.includes("```json")) {
      text = text.split("```json")[1].split("```")[0];
    } else if (text.includes("```")) {
      text = text.split("```")[1].split("```")[0];
    }
    
    try {
      return JSON.parse(text.trim());
    } catch {
      return text.trim();
    }
  }
}

// Export a singleton instance using the validated env
import { env } from "@/lib/env";
export const gemini = new GeminiClient(env.GEMINI_API_KEY);
