import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ServiceStatus {
  status: 'ok' | 'degraded' | 'down';
  latencyMs?: number;
  error?: string;
}

interface HealthResponse {
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
  version: string;
  uptime: number;
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
    gemini: ServiceStatus;
  };
}

// ---------------------------------------------------------------------------
// Individual health checks
// ---------------------------------------------------------------------------

async function checkDatabase(): Promise<ServiceStatus> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { status: 'down', error: 'SUPABASE_URL or SUPABASE_ANON_KEY not configured' };
  }

  const start = Date.now();
  try {
    const supabase = createClient(url, key);
    // Lightweight query — just checks connectivity
    const { error } = await supabase.from('users').select('id').limit(1);
    const latencyMs = Date.now() - start;

    if (error) {
      // Table not existing is not a connectivity failure
      if (error.code === '42P01') {
        return { status: 'ok', latencyMs, error: 'Table "users" does not exist yet (schema not applied)' };
      }
      return { status: 'degraded', latencyMs, error: error.message };
    }

    return { status: 'ok', latencyMs };
  } catch (err) {
    return { status: 'down', latencyMs: Date.now() - start, error: String(err) };
  }
}

async function checkRedis(): Promise<ServiceStatus> {
  const url = process.env.UPSTASH_REDIS_URL;
  const token = process.env.UPSTASH_REDIS_TOKEN;

  if (!url || !token) {
    return { status: 'ok', error: 'Not configured (rate limiting disabled)' };
  }

  const start = Date.now();
  try {
    // Dynamic import to avoid bundling @upstash/redis when not used
    const { Redis } = await import('@upstash/redis');
    const redis = new Redis({ url, token });
    await redis.ping();
    return { status: 'ok', latencyMs: Date.now() - start };
  } catch (err) {
    return { status: 'degraded', latencyMs: Date.now() - start, error: String(err) };
  }
}

async function checkGemini(): Promise<ServiceStatus> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return { status: 'down', error: 'GEMINI_API_KEY not configured' };
  }

  const start = Date.now();
  try {
    // Lightweight "list models" request to verify API key & connectivity
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      { method: 'GET', signal: AbortSignal.timeout(10_000) },
    );
    const latencyMs = Date.now() - start;

    if (!res.ok) {
      return { status: 'degraded', latencyMs, error: `HTTP ${res.status}: ${res.statusText}` };
    }

    return { status: 'ok', latencyMs };
  } catch (err) {
    return { status: 'down', latencyMs: Date.now() - start, error: String(err) };
  }
}

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

const startedAt = Date.now();

/**
 * GET /api/health
 *
 * Returns the health status of all services. Use this endpoint for uptime
 * monitoring (UptimeRobot, Netlify, etc.).
 *
 * - 200 → all critical services healthy
 * - 503 → at least one critical service is down
 */
export async function GET(): Promise<NextResponse<HealthResponse>> {
  const [database, redis, gemini] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkGemini(),
  ]);

  const services = { database, redis, gemini };

  // Overall status is determined by the worst service state
  const allStatuses = Object.values(services).map((s) => s.status);
  let overallStatus: 'ok' | 'degraded' | 'down' = 'ok';
  if (allStatuses.includes('down')) overallStatus = 'down';
  else if (allStatuses.includes('degraded')) overallStatus = 'degraded';

  const body: HealthResponse = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? '1.0.0',
    uptime: Math.floor((Date.now() - startedAt) / 1000),
    services,
  };

  const httpStatus = overallStatus === 'down' ? 503 : 200;

  return NextResponse.json(body, { status: httpStatus });
}
