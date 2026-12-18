import test from 'node:test';
import assert from 'node:assert/strict';
import { getSaintOfTheDay } from '@/lib/saint-of-the-day';

test('retorna o santo exato para uma data catalogada no fuso de Brasília', () => {
  const saint = getSaintOfTheDay('2026-12-17T23:30:00-03:00');
  assert.equal(saint.dateKey, '12-17');
  assert.equal(saint.isExactMatch, true);
  assert.ok(saint.name.includes('São Lázaro'));
  assert.ok(saint.prayer.length > 20);
});

test('retorna a Solenidade do Natal em 25/12 mesmo próximo da meia-noite UTC', () => {
  // 25/12 às 22h00 de Brasília = 26/12 01h00 UTC
  const saint = getSaintOfTheDay('2026-12-26T01:00:00Z');
  assert.equal(saint.dateKey, '12-25');
  assert.equal(saint.isExactMatch, true);
  assert.equal(saint.liturgicalRank, 'Solenidade');
  assert.ok(saint.name.includes('Natividade'));
});

test('aciona fallback sazonal do Advento para datas sem entrada fixa no catálogo', () => {
  const saint = getSaintOfTheDay('2026-12-03');
  assert.equal(saint.dateKey, '12-03');
  assert.equal(saint.isExactMatch, false);
  assert.ok(saint.name.includes('Advento'));
  assert.ok(saint.biography.length > 40);
});

test('aciona fallback do Tempo Comum fora do Advento e Natal', () => {
  const saint = getSaintOfTheDay('2026-07-15');
  assert.equal(saint.dateKey, '07-15');
  assert.equal(saint.isExactMatch, false);
  assert.ok(saint.name.includes('Sagrado Coração'));
});
