import { auth } from "@/app/api/auth/[...nextauth]/route";
import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

/**
 * GET /api/posts
 * 
 * Fetches a list of generated posts for the authenticated user.
 */
export async function GET(req: Request) {
  let session: any = await auth();
  
  // MOCK SESSION FOR LOCAL TESTING
  if (!session || !session.user) {
    session = { user: { id: "guest-user-123", email: "guest@xenriq.com", name: "Guest User" } };
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '0');
  const limit = parseInt(searchParams.get('limit') || '10');

  try {
    const { data, error, count } = await supabase
      .from('posts')
      .select('*', { count: 'exact' })
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .range(page * limit, (page + 1) * limit - 1);

    if (error) throw error;

    return NextResponse.json({ posts: data, total: count });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred while fetching posts";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
