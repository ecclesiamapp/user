import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import { isStagingGateHost } from '@/lib/security/pilotGate';

const PUBLIC_ROUTES = [
  '/',
  '/comunidades',
  '/programacao',
  '/folhetos',
  '/avisos',
  '/noticias',
  '/mensagens',
  '/historia',
  '/ano-jubilar',
  '/dizimo',
  '/secretaria',
  '/secretaria/intencoes',
  '/secretaria/agendamentos',
  '/secretaria/certidoes',
  '/secretaria/sacramentos',
  '/movimentos',
  '/instalar',
  '/meu-espaco',
  '/agenda-liturgica',
];

test('Domínio público oficial (catedraldecolatina.org.br) nunca entra na trava de staging', () => {
  assert.equal(isStagingGateHost('catedraldecolatina.org.br'), false);
  assert.equal(isStagingGateHost('www.catedraldecolatina.org.br'), false);
  assert.equal(isStagingGateHost('ecclesiamapp.com.br'), false);
  assert.equal(isStagingGateHost('portal.catedraldecolatina.org.br'), true);
});

test('Todas as rotas públicas permitem navegação anônima sem redirecionamento em catedraldecolatina.org.br', async () => {
  for (const route of PUBLIC_ROUTES) {
    const req = new NextRequest(`https://catedraldecolatina.org.br${route}`, {
      headers: { host: 'catedraldecolatina.org.br' },
    });
    const res = await proxy(req);
    assert.equal(
      res.status,
      200,
      `Rota pública ${route} deveria retornar 200 sem redirect, mas retornou ${res.status}`
    );
    assert.equal(
      res.headers.get('location'),
      null,
      `Rota pública ${route} não deve redirecionar fiel anônimo`
    );
  }
});
