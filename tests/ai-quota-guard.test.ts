import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkAndConsumeDailyAiQuota,
  enforceAiBudgetGuard,
  isAiFeatureEnabled,
} from '@/lib/ai/aiQuotaGuard';

test('isAiFeatureEnabled respeita AI_ASSISTANT_ENABLED=false', () => {
  const prev = process.env.AI_ASSISTANT_ENABLED;
  try {
    delete process.env.AI_ASSISTANT_ENABLED;
    assert.equal(isAiFeatureEnabled(), true);

    process.env.AI_ASSISTANT_ENABLED = 'false';
    assert.equal(isAiFeatureEnabled(), false);

    const blockedRes = enforceAiBudgetGuard('test-parish-disabled');
    assert.ok(blockedRes);
    assert.equal(blockedRes.status, 503);
  } finally {
    if (prev === undefined) delete process.env.AI_ASSISTANT_ENABLED;
    else process.env.AI_ASSISTANT_ENABLED = prev;
  }
});

test('checkAndConsumeDailyAiQuota bloqueia após atingir o teto diário configurado', () => {
  const scope = `quota-test-${Date.now()}`;
  const first = checkAndConsumeDailyAiQuota(scope, 2);
  const second = checkAndConsumeDailyAiQuota(scope, 2);
  const third = checkAndConsumeDailyAiQuota(scope, 2);

  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  assert.equal(third.limit, 2);
});
