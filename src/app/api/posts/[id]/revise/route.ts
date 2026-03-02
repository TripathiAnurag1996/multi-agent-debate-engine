import { auth } from "@/app/api/auth/[...nextauth]/route";
import { AgentOrchestrator } from "@/services/AgentOrchestrator";
import { DebateStep } from "@/types/agents";
import { NextResponse } from "next/server";
import { z } from "zod";

const reviseSchema = z.object({
  feedback: z.string().min(10).max(500),
  constraints: z.any().optional(),
});

/**
 * POST /api/posts/[id]/revise
 * 
 * Runs a second-pass debate based on specific user feedback.
 * Similar to generate, this follows the SSE pattern for real-time progress.
 */
export async function POST(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  // const { id } = await props.params; // Reserved for DB lookups
  let session = await auth();
  
  // MOCK SESSION FOR LOCAL TESTING
  if (!session) {
    session = { user: { id: "guest-user-123", email: "guest@xenriq.com", name: "Guest User" } } as any;
  }

  try {
    const body = await req.json();
    const { feedback } = reviseSchema.parse(body);

    // TODO: Fetch original post to get brief/voiceProfile context
    // This will be added once the DB orchestration is fully wired.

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
          // In a real revision, we'd pass the previous debate history
          const result = await orchestrator.runDebate(
            `Revision Request: ${feedback}`, 
            { }, // Options will come from previous post record
            sendStep
          );
          
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ agentName: 'System', status: 'done', data: result })}\n\n`));
          controller.close();
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during revision stream";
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
