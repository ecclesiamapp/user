import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import {
  PILOT_GATE_COOKIE_NAME,
  createPilotGateToken,
  isStagingGateHost,
  verifyPilotGateToken,
} from '@/lib/security/pilotGate';

test('isStagingGateHost protege apenas portal.catedraldecolatina.org.br e *.vercel.app', () => {
  assert.equal(isStagingGateHost('portal.catedraldecolatina.org.br'), true);
  assert.equal(isStagingGateHost('ecclesiamapp.vercel.app'), true);
  assert.equal(isStagingGateHost('ecclesiamapp-git-main.vercel.app:443'), true);

  assert.equal(isStagingGateHost('catedraldecolatina.org.br'), false);
  assert.equal(isStagingGateHost('www.catedraldecolatina.org.br'), false);
  assert.equal(isStagingGateHost('ecclesiamapp.com.br'), false);
  assert.equal(isStagingGateHost('localhost:3000'), false);
});

test('Token HMAC-SHA256 valida assinatura correta e rejeita adulteração ou expiração', async () => {
  const secret = 'SenhaPilotoTeste2026!';
  const validToken = await createPilotGateToken(secret, Date.now() + 60_000);
  assert.equal(await verifyPilotGateToken(validToken, secret), true);

  // Adulteração da assinatura
  const [payload, sig] = validToken.split('.');
  const tampered = `${payload}.${sig.replace(/^./, sig[0] === 'a' ? 'b' : 'a')}`;
  assert.equal(await verifyPilotGateToken(tampered, secret), false);

  // Token expirado
  const expiredToken = await createPilotGateToken(secret, Date.now() - 1_000);
  assert.equal(await verifyPilotGateToken(expiredToken, secret), false);

  // Segredo diferente
  assert.equal(await verifyPilotGateToken(validToken, 'OutraSenha!'), false);
});

test('proxy bloqueia portal.catedraldecolatina.org.br sem cookie e libera após token válido', async () => {
  const prevSecret = process.env.STAGING_GATE_PASSWORD;
  process.env.STAGING_GATE_PASSWORD = 'SenhaPilotoTeste2026!';

  try {
    // 1. Sem cookie: redireciona para /acesso-piloto com X-Robots-Tag noindex
    const unauthReq = new NextRequest('https://portal.catedraldecolatina.org.br/', {
      headers: { host: 'portal.catedraldecolatina.org.br' },
    });
    const unauthRes = await proxy(unauthReq);
    assert.equal(unauthRes.status, 307);
    assert.ok(unauthRes.headers.get('location')?.includes('/acesso-piloto'));
    assert.equal(unauthRes.headers.get('x-robots-tag'), 'noindex, nofollow');

    // 2. /api/healthz e /robots.txt permanecem acessíveis sem redirect
    const healthReq = new NextRequest('https://portal.catedraldecolatina.org.br/api/healthz', {
      headers: { host: 'portal.catedraldecolatina.org.br' },
    });
    const healthRes = await proxy(healthReq);
    assert.equal(healthRes.status, 200);

    const robotsReq = new NextRequest('https://portal.catedraldecolatina.org.br/robots.txt', {
      headers: { host: 'portal.catedraldecolatina.org.br' },
    });
    const robotsRes = await proxy(robotsReq);
    assert.equal(robotsRes.status, 200);

    // 3. Com cookie HMAC válido: libera acesso normalmente mantendo noindex
    const token = await createPilotGateToken('SenhaPilotoTeste2026!');
    const authReq = new NextRequest('https://portal.catedraldecolatina.org.br/', {
      headers: {
        host: 'portal.catedraldecolatina.org.br',
        cookie: `${PILOT_GATE_COOKIE_NAME}=${token}`,
      },
    });
    const authRes = await proxy(authReq);
    assert.equal(authRes.status, 200);
    assert.equal(authRes.headers.get('x-robots-tag'), 'noindex, nofollow');

    // 4. Fail-closed: mesmo sem STAGING_GATE_PASSWORD e via x-forwarded-host, portal.* continua bloqueado
    delete process.env.STAGING_GATE_PASSWORD;
    const failClosedReq = new NextRequest('https://portal.catedraldecolatina.org.br/', {
      headers: { 'x-forwarded-host': 'portal.catedraldecolatina.org.br' },
    });
    const failClosedRes = await proxy(failClosedReq);
    assert.equal(failClosedRes.status, 307);
    assert.ok(failClosedRes.headers.get('location')?.includes('/acesso-piloto'));
  } finally {
    if (prevSecret === undefined) {
      delete process.env.STAGING_GATE_PASSWORD;
    } else {
      process.env.STAGING_GATE_PASSWORD = prevSecret;
    }
  }
});
