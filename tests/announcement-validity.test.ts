import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isAnnouncementCurrentlyValid,
  getAnnouncementValidityStatus,
  computeExpirationFromPreset,
  formatBrasiliaDateBr,
} from '@/lib/announcements/validity';

test('isAnnouncementCurrentlyValid respeita is_active, starts_at e expires_at', () => {
  const now = new Date('2026-12-03T15:00:00-03:00');

  assert.equal(
    isAnnouncementCurrentlyValid({ is_active: true, starts_at: null, expires_at: null }, now),
    true
  );
  assert.equal(
    isAnnouncementCurrentlyValid({ is_active: false, starts_at: null, expires_at: null }, now),
    false
  );
  assert.equal(
    isAnnouncementCurrentlyValid(
      { is_active: true, starts_at: '2026-12-04T00:00:00-03:00', expires_at: null },
      now
    ),
    false
  );
  assert.equal(
    isAnnouncementCurrentlyValid(
      { is_active: true, starts_at: '2026-12-01T00:00:00-03:00', expires_at: '2026-12-03T14:59:00-03:00' },
      now
    ),
    false
  );
  assert.equal(
    isAnnouncementCurrentlyValid(
      { is_active: true, starts_at: '2026-12-01T00:00:00-03:00', expires_at: '2026-12-10T23:59:59-03:00' },
      now
    ),
    true
  );
});

test('getAnnouncementValidityStatus classifica active, scheduled, expired e inactive', () => {
  const now = new Date('2026-12-03T15:00:00-03:00');

  assert.equal(getAnnouncementValidityStatus({ is_active: false }, now).status, 'inactive');
  assert.equal(
    getAnnouncementValidityStatus({ is_active: true, starts_at: '2026-12-05T10:00:00-03:00' }, now).status,
    'scheduled'
  );
  assert.equal(
    getAnnouncementValidityStatus({ is_active: true, expires_at: '2026-12-02T23:59:59-03:00' }, now).status,
    'expired'
  );
  const active = getAnnouncementValidityStatus(
    { is_active: true, expires_at: '2026-12-10T23:59:59-03:00' },
    now
  );
  assert.equal(active.status, 'active');
  assert.equal(active.daysRemaining, 8);
});

test('computeExpirationFromPreset calcula 7d, end_of_week e none no fuso de Brasília', () => {
  // 2026-12-03 é quinta-feira; próximo domingo é 2026-12-06
  const thursdayNightUtc = new Date('2026-12-04T01:30:00Z'); // 22:30 de 03/12 em Brasília

  assert.equal(computeExpirationFromPreset('7d', thursdayNightUtc), '2026-12-10T23:59:59-03:00');
  assert.equal(computeExpirationFromPreset('end_of_week', thursdayNightUtc), '2026-12-06T23:59:59-03:00');
  assert.equal(computeExpirationFromPreset('none', thursdayNightUtc), null);
  assert.equal(formatBrasiliaDateBr('2026-12-06T23:59:59-03:00'), '06/12/2026');
});
