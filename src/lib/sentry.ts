/**
 * Sentry error tracking utility.
 *
 * Provides a thin wrapper around @sentry/nextjs so the rest of the codebase
 * can call `captureException` without caring whether Sentry is configured.
 * When `SENTRY_DSN` is not set, all calls are no‑ops.
 *
 * Integration:
 *   1. Set SENTRY_DSN in .env.local
 *   2. Import `captureException` wherever you need error reporting
 *   3. The ErrorBoundary component already uses this module
 */

import * as SentryNext from '@sentry/nextjs';

// ---------------------------------------------------------------------------
// Initialisation
// ---------------------------------------------------------------------------

let initialized = false;

function ensureInit(): boolean {
  if (initialized) return true;

  const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) {
    return false;
  }

  try {
    SentryNext.init({
      dsn,
      environment: process.env.NODE_ENV ?? 'development',
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 1.0,

      // Filter out noisy non‑errors
      beforeSend(event) {
        const message = event.exception?.values?.[0]?.value ?? '';
        const ignoredPatterns = [
          'ResizeObserver loop',
          'AbortError',
          'ChunkLoadError',
          'Loading chunk',
          'NEXT_NOT_FOUND',
        ];
        if (ignoredPatterns.some((p) => message.includes(p))) {
          return null;
        }
        return event;
      },
    });
    initialized = true;
    return true;
  } catch (err) {
    console.warn('[sentry] Failed to initialise Sentry:', err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface ErrorContext {
  /** Authenticated user ID */
  userId?: string;
  /** Related post ID */
  postId?: string;
  /** Which agent failed */
  agentName?: string;
  /** Component stack from React ErrorBoundary */
  componentStack?: string;
  /** Arbitrary extra data */
  [key: string]: string | number | boolean | undefined;
}

/**
 * Capture an exception and send it to Sentry (if configured).
 *
 * Always safe to call — no‑ops when Sentry DSN is absent.
 *
 * @example
 * ```ts
 * try { ... } catch (err) {
 *   captureException(err, { userId: user.id, postId });
 * }
 * ```
 */
export function captureException(error: unknown, context?: ErrorContext): void {
  // Always log to console
  console.error('[error]', error, context);

  if (!ensureInit()) return;

  SentryNext.withScope((scope) => {
    if (context) {
      if (context.userId) scope.setUser({ id: context.userId });
      if (context.postId) scope.setTag('postId', context.postId);
      if (context.agentName) scope.setTag('agent', context.agentName);
      if (context.componentStack) {
        scope.setExtra('componentStack', context.componentStack);
      }

      // Set everything else as tags or extras
      for (const [key, value] of Object.entries(context)) {
        if (!['userId', 'postId', 'agentName', 'componentStack'].includes(key)) {
          scope.setExtra(key, value);
        }
      }
    }

    SentryNext.captureException(error);
  });
}

/**
 * Capture a breadcrumb (useful for tracing user actions before an error).
 */
export function addBreadcrumb(
  message: string,
  category: string,
  data?: Record<string, string | number | boolean>,
): void {
  if (!ensureInit()) return;

  SentryNext.addBreadcrumb({
    message,
    category,
    data,
    level: 'info',
    timestamp: Date.now() / 1000,
  });
}

/**
 * Set the current user for Sentry (call on login).
 */
export function setSentryUser(userId: string, email?: string): void {
  if (!ensureInit()) return;
  SentryNext.setUser({ id: userId, email });
}

/**
 * Clear the current user (call on logout).
 */
export function clearSentryUser(): void {
  if (!ensureInit()) return;
  SentryNext.setUser(null);
}
