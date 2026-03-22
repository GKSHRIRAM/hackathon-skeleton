// lib/rate-limit.ts
// Simple in-memory rate limiter. Works fine for a single-instance hackathon server.
// For multi-instance production: swap the Map for Redis (Upstash).
// NOTE: State resets on server restart — acceptable for hackathon, use Redis in prod.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// SECURITY FIX [H-2]: Cap store size to prevent memory exhaustion from IP flooding
const MAX_STORE_SIZE = 10_000;

// Clean up expired entries every 5 minutes to avoid memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
}, 5 * 60 * 1000);

interface RateLimitOptions {
  /** Max requests allowed in the window */
  limit: number;
  /** Window size in seconds */
  windowSec: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  identifier: string,
  { limit, windowSec }: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSec * 1000;

  // SECURITY FIX [H-2]: Evict expired entries when store approaches size limit
  if (store.size > MAX_STORE_SIZE) {
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) store.delete(key);
    }
    // If still over limit after purge, delete oldest entries
    if (store.size > MAX_STORE_SIZE) {
      const excess = store.size - MAX_STORE_SIZE;
      const keys = store.keys();
      for (let i = 0; i < excess; i++) {
        const next = keys.next();
        if (!next.done) store.delete(next.value);
      }
    }
  }

  const entry = store.get(identifier);

  if (!entry || now > entry.resetAt) {
    // Fresh window
    store.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}

// ── Helpers for common API use cases ────────────────────────────────────────

/** 5 registration attempts per IP per 15 minutes */
export function registerLimit(ip: string) {
  return rateLimit(`register:${ip}`, { limit: 5, windowSec: 15 * 60 });
}

/** 10 login attempts per identifier per 15 minutes */
export function loginLimit(identifier: string) {
  return rateLimit(`login:${identifier}`, { limit: 10, windowSec: 15 * 60 });
}

/** General API: 60 requests per IP per minute */
export function apiLimit(ip: string) {
  return rateLimit(`api:${ip}`, { limit: 60, windowSec: 60 });
}

/** Get real IP from Next.js request headers */
export function getIp(req: Request): string {
  // SECURITY FIX [H-1]: Use x-real-ip first (set by trusted reverse proxy),
  // fall back to the LAST entry in x-forwarded-for (closest to proxy),
  // not the first (which is client-controlled and spoofable).
  const xRealIp = req.headers.get("x-real-ip");
  if (xRealIp) return xRealIp.trim();

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",");
    return parts[parts.length - 1].trim(); // rightmost = set by proxy
  }

  return "unknown";
}
