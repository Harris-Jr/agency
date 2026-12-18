/**
 * Small in-memory rate limiter (fixed window per key).
 * Good enough for a single server. If the site runs on several servers or serverless instances,
 * each keeps its own count, so put a shared limiter (e.g. Redis/Upstash, or the host's WAF) in front.
 */
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  // Drop expired entries now and then so the map can't grow without bound.
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)

  const b = buckets.get(key)
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfterMs: 0 }
  }
  b.count++
  return b.count <= limit ? { ok: true, retryAfterMs: 0 } : { ok: false, retryAfterMs: b.resetAt - now }
}

/** Best guess at the visitor's IP address behind the hosting provider's proxy. */
export function clientIp(h: Headers) {
  return (h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'unknown').trim()
}
