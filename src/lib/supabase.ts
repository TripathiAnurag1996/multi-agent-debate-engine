import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

/**
 * Supabase client for use in browser/client components.
 * Uses the anonymous key for row-level security (RLS) protected operations.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Supabase Admin client for server-side operations that bypass RLS.
 * USE SPARINGLY and only in secure server-side environments.
 */
export const getSupabaseAdmin = () => {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing");
  return createClient(supabaseUrl, serviceKey);
};
