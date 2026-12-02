import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { calculateAgeFromBirthDate, isMinorBirthDate } from '@/lib/security/ageCheck';
import { POST as sacramentsPost } from '@/app/api/secretaria/sacraments/route';
import { POST as dizimoRegisterPost } from '@/app/api/dizimo/register/route';

test('calculateAgeFromBirthDate calcula idade exata e rejeita datas inválidas/futuras', () => {
  const ref = new Date(2026, 11, 1); // 01/12/2026
  assert.equal(calculateAgeFromBirthDate('2008-12-01', ref), 18);
  assert.equal(calculateAgeFromBirthDate('2008-12-02', ref), 17);
  assert.equal(calculateAgeFromBirthDate('2020-05-10', ref), 6);
  assert.equal(calculateAgeFromBirthDate('2027-01-01', ref), null);
  assert.equal(calculateAgeFromBirthDate('2020-02-31', ref), null);
  assert.equal(calculateAgeFromBirthDate('', ref), null);
});

test('isMinorBirthDate identifica corretamente menores de 18 anos', () => {
  const ref = new Date(2026, 11, 1);
  assert.equal(isMinorBirthDate('2010-06-15', 18, ref), true);
  assert.equal(isMinorBirthDate('2000-06-15', 18, ref), false);
});

test('POST /api/secretaria/sacraments bloqueia inscrição de menor/batismo sem parental_consent=true (ECA Digital)', async () => {
  const req = new NextRequest('https://ecclesiamapp.com.br/api/secretaria/sacraments', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.55',
    },
    body: JSON.stringify({
      parish_id: 'c0000000-0000-0000-0000-000000000001',
      sacrament_type: 'eucaristia',
      applicant_name: 'Responsável Teste',
      applicant_phone: '27999990000',
      candidate_name: 'Criança Teste',
      candidate_birth_date: '2016-05-10',
      lgpd_consent: true,
      parental_consent: false,
      idempotency_key: 'sac-test-eca-1234567890',
    }),
  });

  const res = await sacramentsPost(req);
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.ok, false);
  assert.match(body.error, /ECA Digital|responsável legal/i);
});

test('POST /api/dizimo/register bloqueia cadastro de menor de 18 anos (ECA Digital)', async () => {
  const req = new NextRequest('https://ecclesiamapp.com.br/api/dizimo/register', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.56',
    },
    body: JSON.stringify({
      parishId: 'c0000000-0000-0000-0000-000000000001',
      fullName: 'Menor Teste',
      phone: '27999991111',
      email: 'menor@exemplo.com',
      birthDate: '2012-03-20',
    }),
  });

  const res = await dizimoRegisterPost(req);
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.match(body.error, /maiores de 18 anos|ECA Digital/i);
});
