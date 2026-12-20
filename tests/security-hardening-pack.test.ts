import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractClientIp,
  normalizeIpForRateLimit,
} from '@/lib/security/rateLimit';
import { sanitizePostgrestFilterToken } from '@/lib/security/postgrest';

test('normalizeIpForRateLimit mantém IPv4 intacto e agrupa IPv6 pelo prefixo /64', () => {
  assert.equal(normalizeIpForRateLimit('187.45.12.9'), '187.45.12.9');
  assert.equal(
    normalizeIpForRateLimit('2001:db8:85a3::8a2e:370:7334'),
    '2001:0db8:85a3:0000::/64'
  );
  assert.equal(
    normalizeIpForRateLimit('2001:0db8:85a3:0000:1111:2222:3333:4444'),
    '2001:0db8:85a3:0000::/64'
  );
  assert.equal(
    normalizeIpForRateLimit('2001:db8:1:2::1'),
    normalizeIpForRateLimit('2001:db8:1:2:ffff:ffff:ffff:ffff')
  );
});

test('extractClientIp prioriza cf-connecting-ip e aplica agrupamento /64 em IPv6', () => {
  const headers = new Headers({
    'cf-connecting-ip': '2804:14d:5c60:1234::abcd',
    'x-forwarded-for': '10.0.0.1',
  });
  assert.equal(extractClientIp(headers), '2804:014d:5c60:1234::/64');
});

test('sanitizePostgrestFilterToken bloqueia operadores reservados do PostgREST (.or injection)', () => {
  assert.equal(sanitizePostgrestFilterToken('PROT-2026_01'), 'PROT-2026_01');
  assert.equal(
    sanitizePostgrestFilterToken('abc,id.neq.000,email.ilike.%@%'),
    'abcidneq000emaililike'
  );
});
