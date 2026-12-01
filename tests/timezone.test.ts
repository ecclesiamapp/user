import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBrasiliaDate,
  formatBrasiliaLongDate,
  formatBrasiliaRelativeDay,
  getBrasiliaDateISO,
  getBrasiliaDateParts,
  getBrasiliaYear,
} from '@/lib/timezone';

test('Blindagem UTC: 22h30 da Noite de Natal em Brasília (01h30 UTC de 25/12) permanece 24/12/2026', () => {
  // 2026-12-25T01:30:00Z === 2026-12-24 22:30:00 em Brasília (America/Sao_Paulo)
  const missaDoGaloUtc = new Date('2026-12-25T01:30:00Z');

  assert.equal(getBrasiliaDateISO(missaDoGaloUtc), '2026-12-24');
  assert.equal(formatBrasiliaDate(missaDoGaloUtc), '24/12/2026');

  const parts = getBrasiliaDateParts(missaDoGaloUtc);
  assert.equal(parts.day, 24);
  assert.equal(parts.month, 12);
  assert.equal(parts.hour, 22);
  assert.equal(parts.minute, 30);
  assert.equal(parts.weekday, 4); // Quinta-feira, 24/12/2026
});

test('Blindagem Ano Novo: 23h15 de 31/12/2026 em Brasília (02h15 UTC de 01/01/2027) mantém ano 2026', () => {
  const viradaUtc = new Date('2027-01-01T02:15:00Z');

  assert.equal(getBrasiliaYear(viradaUtc), 2026);
  assert.equal(getBrasiliaDateISO(viradaUtc), '2026-12-31');
});

test('Strings apenas de data (YYYY-MM-DD) não sofrem deslocamento para o dia anterior', () => {
  assert.equal(formatBrasiliaDate('2026-12-25'), '25/12/2026');
  assert.equal(formatBrasiliaLongDate('2026-12-25'), '25 de dezembro de 2026');
  assert.equal(getBrasiliaDateParts('2026-12-25').weekday, 5); // Sexta-feira
});

test('formatBrasiliaRelativeDay distingue Hoje, Ontem e dd/MM respeitando meia-noite de Brasília', () => {
  // Referência: 2026-12-24 às 22:00 Brasília (2026-12-25T01:00:00Z)
  const ref = new Date('2026-12-25T01:00:00Z');

  // Publicado no mesmo dia às 08:00 Brasília (2026-12-24T11:00:00Z)
  assert.equal(formatBrasiliaRelativeDay('2026-12-24T11:00:00Z', ref), 'Hoje');

  // Publicado no dia anterior às 19:00 Brasília (2026-12-23T22:00:00Z)
  assert.equal(formatBrasiliaRelativeDay('2026-12-23T22:00:00Z', ref), 'Ontem');

  // Publicado em 20/12/2026
  assert.equal(formatBrasiliaRelativeDay('2026-12-20T15:00:00Z', ref), '20/12');
});
