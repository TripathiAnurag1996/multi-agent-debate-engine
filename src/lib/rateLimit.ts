import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type UserTier = 'free' | 'pro' | 'team';

interface RateLimitResult {
  /** Whether the request is allowed */
  allowed: boolean;
  /** Requests remaining in the current window */
  remaining: number;
  /** Unix‑ms timestamp when the window resets */
  resetAt: number;
  /** Human‑readable reason if blocked */
  reason?: string;
}

// ---------------------------------------------------------------------------
// Tier limits — requests per HOUR
// ---------------------------------------------------------------------------

const TIER_LIMITS: Record<UserTier, { requests: number; window: `${number} ${'s' | 'm' | 'h'}` }> = {
  free: { requests: 10, window: '1 h' },
  pro:  { requests: 100, window: '1 h' },
  team: { requests: 1000, window: '1 h' },
};

// ---------------------------------------------------------------------------
// Redis client & rate limiter (lazy‑initialized)
// ---------------------------------------------------------------------------

let redis: Redis | null = null;
let limiters: Map<UserTier, Ratelimit> = new Map();

function getRedis(): Redis | null {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_URL;
  const token = process.env.UPSTASH_REDIS_TOKEN;

  if (!url || !token) {
    console.warn('[rateLimit] UPSTASH_REDIS_URL or UPSTASH_REDIS_TOKEN not set — rate limiting disabled.');
    return null;
  }

  redis = new Redis({ url, token });
  return redis;
}

function getLimiter(tier: UserTier): Ratelimit | null {
  const r = getRedis();
  if (!r) return null;

  if (!limiters.has(tier)) {
    const cfg = TIER_LIMITS[tier];
    limiters.set(
      tier,
      new Ratelimit({
        redis: r,
        // Sliding window is more fair than fixed window
        limiter: Ratelimit.slidingWindow(cfg.requests, cfg.window),
        analytics: true,
        prefix: 'consensus:ratelimit',
      }),
    );
  }

  return limiters.get(tier) ?? null;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Check whether a user is within their rate limit for a given endpoint.
 *
 * Throws a 429‑style error with `{ status: 429 }` if rate limit is exceeded.
 * When Redis is not configured the call is a no‑op (always allows).
 *
 * @param userId  - Authenticated user ID
 * @param endpoint - Logical endpoint name, e.g. `"generate-post"`
 * @param tier     - User tier (free / pro / team)
 * @returns RateLimitResult with remaining count & reset timestamp
 *
 * @example
 * ```ts
 * // In an API route handler
 * const rl = await checkRateLimit(userId, 'generate-post', 'free');
 * // Add headers to response
 * headers.set('X-RateLimit-Remaining', String(rl.remaining));
 * ```
 */
export async function checkRateLimit(
  userId: string,
  endpoint: string,
  tier: UserTier,
): Promise<RateLimitResult> {
  const limiter = getLimiter(tier);

  // If Redis isn't configured, allow everything (dev mode)
  if (!limiter) {
    return { allowed: true, remaining: 999, resetAt: Date.now() + 3_600_000 };
  }

  const key = `${userId}:${endpoint}`;
  const { success, remaining, reset } = await limiter.limit(key);

  if (!success) {
    const cfg = TIER_LIMITS[tier];
    const err = new Error(
      `Rate limit exceeded for ${tier} tier. Max ${cfg.requests} requests per hour. Resets at ${new Date(reset).toISOString()}.`,
    );
    (err as NodeJS.ErrnoException).code = 'RATE_LIMIT_EXCEEDED';
    // Attach status so the caller can return the right HTTP code
    Object.assign(err, { status: 429, remaining: 0, resetAt: reset });
    throw err;
  }

  return { allowed: true, remaining, resetAt: reset };
}

/**
 * Returns rate‑limit headers to attach to the HTTP response.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': new Date(result.resetAt).toISOString(),
  };
}
