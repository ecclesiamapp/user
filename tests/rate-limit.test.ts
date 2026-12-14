import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkDistributedRateLimit,
  checkServerRateLimit,
  extractClientIp,
  recordServerRateLimitFailure,
  resetDistributedRateLimit,
  resetServerRateLimit,
} from '@/lib/security/rateLimit';

test('extractClientIp extrai o primeiro IP válido de x-forwarded-for e x-real-ip', () => {
  const headersForwarded = new Headers({
    'x-forwarded-for': '203.0.113.42, 10.0.0.1',
  });
  assert.equal(extractClientIp(headersForwarded), '203.0.113.42');

  const headersRealIp = new Headers({ 'x-real-ip': '198.51.100.12' });
  assert.equal(extractClientIp(headersRealIp), '198.51.100.12');

  const emptyHeaders = new Headers();
  assert.equal(extractClientIp(emptyHeaders), 'unknown');
});

test('Rate limiter bloqueia após atingir maxAttempts e limpa no reset', () => {
  const key = `test-lock-${Date.now()}`;
  const cfg = { maxAttempts: 3, windowMs: 60_000, lockoutMs: 120_000 };

  assert.equal(checkServerRateLimit(key, cfg).allowed, true);

  const f1 = recordServerRateLimitFailure(key, cfg);
  assert.equal(f1.allowed, true);
  assert.equal(f1.remainingAttempts, 2);

  const f2 = recordServerRateLimitFailure(key, cfg);
  assert.equal(f2.allowed, true);
  assert.equal(f2.remainingAttempts, 1);

  const f3 = recordServerRateLimitFailure(key, cfg);
  assert.equal(f3.allowed, false);
  assert.equal(f3.remainingAttempts, 0);
  assert.ok(f3.retryAfterSeconds > 0);

  const blockedCheck = checkServerRateLimit(key, cfg);
  assert.equal(blockedCheck.allowed, false);

  resetServerRateLimit(key);
  const afterReset = checkServerRateLimit(key, cfg);
  assert.equal(afterReset.allowed, true);
  assert.equal(afterReset.remainingAttempts, 3);
});

test('extractClientIp prioriza cf-connecting-ip da Cloudflare sobre x-forwarded-for', () => {
  const headers = new Headers({
    'cf-connecting-ip': '192.0.2.77',
    'x-forwarded-for': '203.0.113.42, 10.0.0.1',
  });
  assert.equal(extractClientIp(headers), '192.0.2.77');
});

test('checkDistributedRateLimit faz fallback para limiter em memória sem Upstash configurado', async () => {
  const key = `test-dist-${Date.now()}`;
  const cfg = { maxAttempts: 2, windowMs: 60_000, lockoutMs: 60_000 };

  const r1 = await checkDistributedRateLimit(key, cfg);
  assert.equal(r1.allowed, true);
  assert.equal(r1.remainingAttempts, 1);

  const r2 = await checkDistributedRateLimit(key, cfg);
  assert.equal(r2.allowed, false);
  assert.equal(r2.remainingAttempts, 0);

  resetServerRateLimit(key);
});

test('Trava por conta bloqueia força bruta distribuída mesmo com rotação de IPs e limpa no reset', async () => {
  const email = `admin-${Date.now()}@catedral.org.br`;
  const accountKey = `login-account:${email}`;
  const cfg = { maxAttempts: 5, windowMs: 60_000, lockoutMs: 60_000 };

  for (let i = 1; i <= 4; i++) {
    const ipKey = `login:${email}::198.51.100.${i}`;
    const [ipRes, accRes] = await Promise.all([
      checkDistributedRateLimit(ipKey, cfg),
      checkDistributedRateLimit(accountKey, cfg),
    ]);
    assert.equal(ipRes.allowed, true);
    assert.equal(accRes.allowed, true);
    resetServerRateLimit(ipKey);
  }

  // 5ª tentativa com novo IP atinge o limite da conta
  const fifthAcc = await checkDistributedRateLimit(accountKey, cfg);
  assert.equal(fifthAcc.allowed, false);

  await resetDistributedRateLimit(accountKey);
  const afterReset = await checkDistributedRateLimit(accountKey, cfg);
  assert.equal(afterReset.allowed, true);
  await resetDistributedRateLimit(accountKey);
});

