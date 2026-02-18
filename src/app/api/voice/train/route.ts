import { auth } from "@/app/api/auth/[...nextauth]/route";
import { VoiceAnalyzer } from "@/services/VoiceAnalyzer";
import { NextResponse } from "next/server";
import { z } from "zod";

const trainSchema = z.object({
  samples: z.array(z.string().min(10)).min(1).max(5),
});

/**
 * POST /api/voice/train
 * 
 * Analyzes sample posts to create or update a user's brand voice profile.
 */
export async function POST(req: Request) {
  let session: any = await auth();
  
  // MOCK SESSION FOR LOCAL TESTING
  if (!session || !session.user) {
    session = { user: { id: "guest-user-123", email: "guest@xenriq.com", name: "Guest User" } };
  }

  try {
    const body = await req.json();
    const { samples } = trainSchema.parse(body);

    const analyzer = new VoiceAnalyzer();
    const profile = await analyzer.analyzeSamples(samples);

    // TODO: Save profile to Supabase users table once DB client is ready
    
    return NextResponse.json({ 
      success: true, 
      profile,
      message: "Voice training completed successfully"
    });

  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during voice training";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
