export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const MAX_BUCKETS = 5_000;

const memoryBuckets = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

function checkMemoryRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  if (memoryBuckets.size > MAX_BUCKETS) {
    for (const [k, ts] of memoryBuckets.entries()) {
      const fresh = ts.filter((t) => t > cutoff);
      if (fresh.length === 0) memoryBuckets.delete(k);
      else memoryBuckets.set(k, fresh);
    }
  }

  const hits = (memoryBuckets.get(key) ?? []).filter((t) => t > cutoff);
  if (hits.length >= MAX_REQUESTS) {
    const oldest = hits[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000)),
    };
  }

  hits.push(now);
  memoryBuckets.set(key, hits);
  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - hits.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Sliding-window limiter per IP.
 * Uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL + TOKEN are configured,
 * otherwise falls back seamlessly to an in-memory sliding window.
 */
export async function checkRateLimit(request: Request): Promise<RateLimitResult> {
  const ip = getClientIp(request);
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!upstashUrl || !upstashToken) {
    return checkMemoryRateLimit(`eval:${ip}`);
  }

  const bucketKey = `sysmis:rl:${ip}:${Math.floor(Date.now() / WINDOW_MS)}`;
  try {
    const resp = await fetch(`${upstashUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', bucketKey],
        ['EXPIRE', bucketKey, '70'],
      ]),
    });
    if (!resp.ok) return checkMemoryRateLimit(`eval:${ip}`);
    const data = (await resp.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 0);
    if (count > MAX_REQUESTS) {
      return { allowed: false, remaining: 0, retryAfterSeconds: 60 };
    }
    return {
      allowed: true,
      remaining: Math.max(0, MAX_REQUESTS - count),
      retryAfterSeconds: 0,
    };
  } catch {
    return checkMemoryRateLimit(`eval:${ip}`);
  }
}
