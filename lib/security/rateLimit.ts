/**
 * Rate Limiter em memória no servidor (sliding-window) para rotas de autenticação e APIs sensíveis.
 * Substitui o antigo rate-limit inseguro em localStorage.
 */

export interface RateLimitConfig {
  maxAttempts?: number;
  windowMs?: number;
  lockoutMs?: number;
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
}

interface RateLimitBucket {
  attempts: number[];
  lockedUntil: number | null;
}

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const DEFAULT_LOCKOUT_MS = 3 * 60 * 1000; // 3 minutos

const globalStore = globalThis as unknown as {
  __ecclesiamRateLimitMap?: Map<string, RateLimitBucket>;
};

const buckets: Map<string, RateLimitBucket> =
  globalStore.__ecclesiamRateLimitMap ?? new Map<string, RateLimitBucket>();

if (!globalStore.__ecclesiamRateLimitMap) {
  globalStore.__ecclesiamRateLimitMap = buckets;
}

function cleanupExpiredBuckets(now: number, windowMs: number): void {
  if (buckets.size < 250) return;
  for (const [key, bucket] of buckets.entries()) {
    const activeAttempts = bucket.attempts.filter((ts) => now - ts < windowMs);
    const lockActive = bucket.lockedUntil !== null && bucket.lockedUntil > now;
    if (activeAttempts.length === 0 && !lockActive) {
      buckets.delete(key);
    } else {
      bucket.attempts = activeAttempts;
      if (!lockActive) bucket.lockedUntil = null;
    }
  }
}

/**
 * Normaliza endereços IPv6 para o prefixo /64, impedindo bypass de rate limit
 * por rotação dos últimos 64 bits na mesma sub-rede. IPv4 é mantido intacto.
 */
export function normalizeIpForRateLimit(rawIp: string): string {
  const cleaned = rawIp.trim().replace(/^\[|\]$/g, "").split("%")[0];
  if (!cleaned || !cleaned.includes(":")) {
    return cleaned || "unknown";
  }

  const lower = cleaned.toLowerCase();
  const [leftRaw, rightRaw, ...extra] = lower.split("::");
  if (extra.length > 0) return lower;

  const left = leftRaw ? leftRaw.split(":").filter(Boolean) : [];
  const right = rightRaw !== undefined && rightRaw !== "" ? rightRaw.split(":").filter(Boolean) : [];

  const totalHextets = 8;
  let full: string[];
  if (lower.includes("::")) {
    const missing = totalHextets - (left.length + right.length);
    if (missing < 0) return lower;
    full = [...left, ...Array(missing).fill("0"), ...right];
  } else {
    if (left.length !== totalHextets) return lower;
    full = left;
  }

  const prefix64 = full
    .slice(0, 4)
    .map((h) => h.padStart(4, "0"))
    .join(":");
  return `${prefix64}::/64`;
}

export function extractClientIp(headers: Headers): string {
  // Prioriza o cabeçalho confiável de borda da Cloudflare (Proxy Nuvem Laranja)
  const cfConnectingIp = headers.get("cf-connecting-ip")?.trim();
  if (cfConnectingIp) return normalizeIpForRateLimit(cfConnectingIp);

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return normalizeIpForRateLimit(first);
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return normalizeIpForRateLimit(realIp);
  return "unknown";
}

export function checkServerRateLimit(
  key: string,
  config: RateLimitConfig = {}
): RateLimitStatus {
  const now = Date.now();
  const maxAttempts = config.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const windowMs = config.windowMs ?? DEFAULT_WINDOW_MS;

  cleanupExpiredBuckets(now, windowMs);

  const existing = buckets.get(key);
  if (!existing) {
    return { allowed: true, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
  }

  if (existing.lockedUntil !== null && existing.lockedUntil > now) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.lockedUntil - now) / 1000)
    );
    return { allowed: false, remainingAttempts: 0, retryAfterSeconds };
  }

  if (existing.lockedUntil !== null && existing.lockedUntil <= now) {
    existing.lockedUntil = null;
    existing.attempts = [];
  }

  existing.attempts = existing.attempts.filter((ts) => now - ts < windowMs);
  const remainingAttempts = Math.max(0, maxAttempts - existing.attempts.length);

  return {
    allowed: remainingAttempts > 0,
    remainingAttempts,
    retryAfterSeconds: 0,
  };
}

export function recordServerRateLimitFailure(
  key: string,
  config: RateLimitConfig = {}
): RateLimitStatus {
  const now = Date.now();
  const maxAttempts = config.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const windowMs = config.windowMs ?? DEFAULT_WINDOW_MS;
  const lockoutMs = config.lockoutMs ?? DEFAULT_LOCKOUT_MS;

  const bucket = buckets.get(key) ?? { attempts: [], lockedUntil: null };
  bucket.attempts = bucket.attempts.filter((ts) => now - ts < windowMs);
  bucket.attempts.push(now);

  if (bucket.attempts.length >= maxAttempts) {
    bucket.lockedUntil = now + lockoutMs;
    buckets.set(key, bucket);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(lockoutMs / 1000),
    };
  }

  buckets.set(key, bucket);
  return {
    allowed: true,
    remainingAttempts: Math.max(0, maxAttempts - bucket.attempts.length),
    retryAfterSeconds: 0,
  };
}

export function resetServerRateLimit(key: string): void {
  buckets.delete(key);
}

/**
 * Rate limiter distribuído opcional via Upstash Redis REST API.
 * Quando UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN não estão configurados
 * (ou em caso de timeout de rede), faz fallback seguro para o limiter em memória.
 */
export async function checkDistributedRateLimit(
  key: string,
  config: RateLimitConfig = {}
): Promise<RateLimitStatus> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!upstashUrl || !upstashToken) {
    const local = checkServerRateLimit(key, config);
    if (!local.allowed) return local;
    return recordServerRateLimitFailure(key, config);
  }

  const maxAttempts = config.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const windowSeconds = Math.max(
    1,
    Math.ceil((config.windowMs ?? DEFAULT_WINDOW_MS) / 1000)
  );
  const redisKey = `ecclesiam:rl:${key}`;

  try {
    const res = await fetch(`${upstashUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSeconds, "NX"],
        ["TTL", redisKey],
      ]),
      signal: AbortSignal.timeout(1500),
    });

    if (!res.ok) {
      return checkServerRateLimit(key, config);
    }

    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 1);
    const ttl = Math.max(1, Number(data?.[2]?.result ?? windowSeconds));

    if (count > maxAttempts) {
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: ttl,
      };
    }

    return {
      allowed: true,
      remainingAttempts: Math.max(0, maxAttempts - count),
      retryAfterSeconds: 0,
    };
  } catch {
    return checkServerRateLimit(key, config);
  }
}

export async function resetDistributedRateLimit(key: string): Promise<void> {
  resetServerRateLimit(key);
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!upstashUrl || !upstashToken) return;

  try {
    await fetch(`${upstashUrl}/del/${encodeURIComponent(`ecclesiam:rl:${key}`)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${upstashToken}` },
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // Falha silenciosa no reset remoto não bloqueia autenticação bem-sucedida
  }
}

