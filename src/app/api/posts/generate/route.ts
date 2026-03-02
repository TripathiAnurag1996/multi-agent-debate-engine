import { auth } from "@/app/api/auth/[...nextauth]/route";
import { AgentOrchestrator } from "@/services/AgentOrchestrator";
import { DebateStep, VoiceProfile } from "@/types/agents";
import { NextResponse } from "next/server";
import { z } from "zod";

const generateSchema = z.object({
  brief: z.string().min(30).max(500),
  audience: z.string().optional(),
  tone: z.string().optional(),
  voiceProfile: z.unknown().optional(),
});

/**
 * POST /api/posts/generate
 * 
 * Initiates a multi-agent debate session.
 * Uses Server-Sent Events (SSE) to stream the debate progress to the client.
 */
export async function POST(req: Request) {
  let session: any = await auth();
  
  // MOCK SESSION FOR LOCAL TESTING
  if (!session || !session.user) {
    session = { user: { id: "guest-user-123", email: "guest@xenriq.com", name: "Guest User" } };
  }

  try {
    const body = await req.json();
    const { brief, audience, tone, voiceProfile } = generateSchema.parse(body);
    const typedVoiceProfile = voiceProfile as VoiceProfile | undefined;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendStep = async (step: DebateStep) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(step)}\n\n`));
          
          // PREMIUM SYNC: Calculate typing time to avoid overlapping content
          const content = typeof step.data === 'string' 
            ? step.data 
            : (step.data && typeof step.data === 'object' && !Array.isArray(step.data) && 'content' in step.data)
              ? String(step.data.content)
              : step.message || "";
          
          if (content && step.status === 'done') {
            const typingDelay = Math.min(content.length * 15, 3000); // 15ms per char, cap at 3s
            await new Promise(r => setTimeout(r, typingDelay));
          }
        };

        const orchestrator = new AgentOrchestrator();
        
        try {
          const result = await orchestrator.runDebate(brief, { audience, tone, voiceProfile: typedVoiceProfile }, sendStep);
          
          // Final result
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ agentName: 'System', status: 'done', data: result })}\n\n`));
          controller.close();
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during streaming";
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ agentName: 'System', status: 'error', data: errorMessage })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });

  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const errorMessage = error instanceof Error ? error.message : "An unexpected internal error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
