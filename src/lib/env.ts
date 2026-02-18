import { z } from 'zod';

/**
 * Zod schema for all environment variables required by the application.
 *
 * — Required vars fail hard at startup with a clear error.
 * — Optional vars fall back to `undefined` and are feature‑gated at runtime.
 *
 * Import `env` anywhere on the server side to get fully typed access:
 *
 *   import { env } from '@/lib/env';
 *   const key = env.GEMINI_API_KEY;
 */

const envSchema = z.object({
  // ── Supabase ───────────────────────────────────────────────────────────
  SUPABASE_URL: z
    .string()
    .min(1, 'SUPABASE_URL is required')
    .url('SUPABASE_URL must be a valid URL'),

  SUPABASE_ANON_KEY: z
    .string()
    .min(1, 'SUPABASE_ANON_KEY is required')
    .min(32, 'SUPABASE_ANON_KEY must be at least 32 characters'),

  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(32, 'SUPABASE_SERVICE_ROLE_KEY must be at least 32 characters')
    .optional(),

  // ── AI ──────────────────────────────────────────────────────────────────
  GEMINI_API_KEY: z
    .string()
    .min(1, 'GEMINI_API_KEY is required'),

  // ── Auth ────────────────────────────────────────────────────────────────
  NEXTAUTH_SECRET: z
    .string()
    .min(1, 'NEXTAUTH_SECRET is required')
    .min(32, 'NEXTAUTH_SECRET must be at least 32 characters'),

  NEXTAUTH_URL: z
    .string()
    .min(1, 'NEXTAUTH_URL is required')
    .url('NEXTAUTH_URL must be a valid URL'),

  // ── Google OAuth (optional) ─────────────────────────────────────────────
  GOOGLE_CLIENT_ID: z.string().optional().or(z.literal('')),
  GOOGLE_CLIENT_SECRET: z.string().optional().or(z.literal('')),

  // ── Upstash Redis (optional — rate limiting disabled when absent) ──────
  UPSTASH_REDIS_URL: z.string().url().optional().or(z.literal('')),
  UPSTASH_REDIS_TOKEN: z.string().optional().or(z.literal('')),

  // ── Observability (optional) ───────────────────────────────────────────
  SENTRY_DSN: z.string().url().optional().or(z.literal('')),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional().or(z.literal('')),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional().or(z.literal('')),
});

// ── Parsed & validated env object ──────────────────────────────────────────

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  ✗ ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    console.error(
      '\n╔══════════════════════════════════════════════════════╗\n' +
      '║   ❌ Environment Variable Validation Failed          ║\n' +
      '╚══════════════════════════════════════════════════════╝\n\n' +
      formatted +
      '\n\n  → Copy .env.example to .env.local and fill in the values.\n',
    );

    throw new Error(`Invalid environment variables:\n${formatted}`);
  }

  return parsed.data;
}

/**
 * Typed, validated environment variables.
 * Accessing this on the server side triggers validation on first use.
 */
export const env: Env = validateEnv();
