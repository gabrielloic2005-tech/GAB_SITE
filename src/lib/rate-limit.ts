type LoginBucket = {
  failures: number;
  firstAt: number;
  lockedUntil: number;
};

type Counter = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_KEYS = 5000;

const globalStore = globalThis as unknown as {
  __npsLoginBuckets?: Map<string, LoginBucket>;
  __npsRateCounters?: Map<string, Counter>;
};

const loginBuckets = (globalStore.__npsLoginBuckets ??= new Map<string, LoginBucket>());
const counters = (globalStore.__npsRateCounters ??= new Map<string, Counter>());

function prune(map: Map<string, unknown>): void {
  if (map.size > MAX_KEYS) map.clear();
}

export const LOGIN_MAX_FAILURES = MAX_FAILURES;
export const LOGIN_LOCK_MINUTES = LOCK_MS / 60000;

/** Returns whether a login attempt from `key` is currently allowed. */
export function checkLoginAllowed(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = loginBuckets.get(key);
  if (!bucket) return { allowed: true, retryAfterSeconds: 0 };

  if (bucket.lockedUntil > now) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.lockedUntil - now) / 1000) };
  }
  if (bucket.lockedUntil > 0 || now - bucket.firstAt > WINDOW_MS) {
    loginBuckets.delete(key);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Record a failed login. Locks the key for LOCK_MS after MAX_FAILURES failures inside the window. */
export function recordLoginFailure(key: string): { failures: number; locked: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  let bucket = loginBuckets.get(key);
  if (!bucket || (bucket.lockedUntil > 0 && bucket.lockedUntil <= now) || (bucket.lockedUntil === 0 && now - bucket.firstAt > WINDOW_MS)) {
    bucket = { failures: 0, firstAt: now, lockedUntil: 0 };
  }
  bucket.failures += 1;
  if (bucket.failures >= MAX_FAILURES) bucket.lockedUntil = now + LOCK_MS;
  prune(loginBuckets);
  loginBuckets.set(key, bucket);
  return {
    failures: bucket.failures,
    locked: bucket.lockedUntil > now,
    retryAfterSeconds: bucket.lockedUntil > now ? Math.ceil((bucket.lockedUntil - now) / 1000) : 0
  };
}

export function resetLoginFailures(key: string): void {
  loginBuckets.delete(key);
}

/** Simple fixed-window limiter for public endpoints (form submissions). */
export function hitRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = counters.get(key);
  if (!existing || existing.resetAt <= now) {
    prune(counters);
    counters.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  existing.count += 1;
  if (existing.count > limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}
