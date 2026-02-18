/**
 * Analytics tracking utility.
 *
 * Uses PostHog when configured via NEXT_PUBLIC_POSTHOG_KEY. Falls back to a
 * no‑op implementation so analytics calls never throw, even when PostHog
 * isn't wired up yet.
 *
 * Usage (client components):
 *   import { trackEvent, identifyUser } from '@/lib/analytics';
 *   trackEvent('post_generated', { rounds: 1, consensusScore: 0.9 });
 *
 * Usage (server/API routes):
 *   import { trackServerEvent } from '@/lib/analytics';
 *   trackServerEvent('post_generated', userId, { ... });
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** All tracked event names — extend this union as the product evolves */
export type EventName =
  | 'user_signed_up'
  | 'first_post_generated'
  | 'post_generated'
  | 'post_revised'
  | 'post_copied'
  | 'debate_viewed'
  | 'voice_training_completed'
  | 'upgraded_to_pro'
  | 'onboarding_completed'
  | 'credit_limit_reached';

export type EventProperties = Record<string, string | number | boolean | null | undefined>;

// ---------------------------------------------------------------------------
// Client‑side analytics (PostHog)
// ---------------------------------------------------------------------------

let posthogInstance: any = null;
let initPromise: Promise<void> | null = null;

/**
 * Lazily initialise PostHog on the client. This is safe to call multiple
 * times — it only runs the init logic once.
 */
async function ensurePostHog(): Promise<typeof posthogInstance> {
  if (typeof window === 'undefined') return null;

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return null;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        const posthog = (await import('posthog-js')).default;
        posthog.init(key, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com',
          person_profiles: 'identified_only',
          capture_pageview: false, // We handle this manually via Next.js router
          loaded: () => {
            posthogInstance = posthog;
          },
        });
        posthogInstance = posthog;
      } catch (err) {
        console.warn('[analytics] PostHog initialisation failed:', err);
      }
    })();
  }

  await initPromise;
  return posthogInstance;
}

/**
 * Track a named event (client‑side). No‑ops gracefully if PostHog is not
 * configured.
 */
export async function trackEvent(event: EventName, properties?: EventProperties): Promise<void> {
  try {
    const ph = await ensurePostHog();
    if (ph) {
      ph.capture(event, properties ?? {});
    } else {
      // Fallback: log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.debug(`[analytics] ${event}`, properties ?? {});
      }
    }
  } catch {
    // Never let analytics crash the app
  }
}

/**
 * Identify a user (call after login / signup).
 */
export async function identifyUser(
  userId: string,
  traits?: Record<string, string | number | boolean>,
): Promise<void> {
  try {
    const ph = await ensurePostHog();
    if (ph) {
      ph.identify(userId, traits);
    }
  } catch {
    // Swallow
  }
}

/**
 * Reset the current user identity (call on logout).
 */
export async function resetAnalytics(): Promise<void> {
  try {
    const ph = await ensurePostHog();
    if (ph) {
      ph.reset();
    }
  } catch {
    // Swallow
  }
}

// ---------------------------------------------------------------------------
// Server‑side event tracking (lightweight HTTP call to PostHog)
// ---------------------------------------------------------------------------

/**
 * Track an event from server code (API routes, server actions). Uses PostHog's
 * HTTP capture endpoint. No‑ops when PostHog is not configured.
 */
export async function trackServerEvent(
  event: EventName,
  distinctId: string,
  properties?: EventProperties,
): Promise<void> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com';

  if (!key) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[analytics:server] ${event}`, { distinctId, ...properties });
    }
    return;
  }

  try {
    await fetch(`${host}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: key,
        event,
        distinct_id: distinctId,
        properties: { ...properties, $lib: 'consensus-server' },
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    // Fire-and-forget — never block the main request
  }
}
