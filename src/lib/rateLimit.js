/**
 * Lightweight in-memory sliding-window rate limiter for API routes.
 * Note: In multi-instance serverless deployments (Vercel), each instance keeps
 * its own window, which still prevents burst abuse per warm lambda. For global
 * enforcement, pair with Upstash Redis or Vercel WAF rules.
 */
const buckets = new Map();

const CLEANUP_INTERVAL_MS = 60_000;
let lastCleanup = Date.now();

function cleanupOldEntries(now) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, entry] of buckets.entries()) {
    if (now > entry.resetAt) {
      buckets.delete(key);
    }
  }
}

export function checkRateLimit(identifier, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  cleanupOldEntries(now);

  const existing = buckets.get(identifier);
  if (!existing || now > existing.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count };
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local";
}
