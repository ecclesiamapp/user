import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'https://example.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'test-anon-key-placeholder';

import { POST as mfaVerifyPost } from '@/app/api/auth/mfa/verify/route';
import { POST as historySuggestionPost } from '@/app/api/historia/sugestoes/route';
import {
  GET as adminHistorySuggestionsGet,
  PATCH as adminHistorySuggestionsPatch,
} from '@/app/api/admin/historia/sugestoes/route';
import { GET as adminEmailsGet } from '@/app/api/admin/emails/route';

test('POST /api/auth/mfa/verify rejeita factorId ausente ou código inválido com HTTP 400', async () => {
  const invalidPayloads = [
    {},
    { factorId: '', code: '123456' },
    { factorId: 'factor-123', code: '12345' },
    { factorId: 'factor-123', code: 'abc123' },
    { factorId: 'factor-123', code: '1234567' },
  ];

  for (const payload of invalidPayloads) {
    const req = new NextRequest('https://ecclesiamapp.com.br/api/auth/mfa/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const res = await mfaVerifyPost(req);
    assert.equal(res.status, 400, `Esperado HTTP 400 para payload=${JSON.stringify(payload)}`);
    const json = (await res.json()) as { ok: boolean; error?: string };
    assert.equal(json.ok, false);
    assert.ok(json.error);
  }
});

test('POST /api/historia/sugestoes rejeita categoria inválida com HTTP 400', async () => {
  const formData = new FormData();
  formData.set('category', 'categoria_inexistente');
  formData.set('suggestion_text', 'Sugestão histórica válida com mais de dez caracteres.');

  const req = new NextRequest('https://catedraldecolatina.org.br/api/historia/sugestoes', {
    method: 'POST',
    headers: { 'x-forwarded-for': '198.51.100.11' },
    body: formData,
  });

  const res = await historySuggestionPost(req);
  assert.equal(res.status, 400);
  const json = (await res.json()) as { ok: boolean; error?: string };
  assert.equal(json.ok, false);
});

test('POST /api/historia/sugestoes rejeita texto curto (< 10 chars após sanitização) com HTTP 400', async () => {
  const formData = new FormData();
  formData.set('category', 'marco_historico');
  formData.set('suggestion_text', '  <oi>  ');

  const req = new NextRequest('https://catedraldecolatina.org.br/api/historia/sugestoes', {
    method: 'POST',
    headers: { 'x-forwarded-for': '198.51.100.12' },
    body: formData,
  });

  const res = await historySuggestionPost(req);
  assert.equal(res.status, 400);
  const json = (await res.json()) as { ok: boolean; error?: string };
  assert.equal(json.ok, false);
});

test('POST /api/historia/sugestoes rejeita anexo SVG não permitido e PNG com magic bytes falsificados (HTTP 400)', async () => {
  // Caso 1: MIME não permitido (image/svg+xml)
  const svgForm = new FormData();
  svgForm.set('category', 'patrimonio');
  svgForm.set('suggestion_text', 'Registro fotográfico da fachada antiga da Catedral.');
  svgForm.set(
    'attachment',
    new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], 'xss.svg', {
      type: 'image/svg+xml',
    })
  );

  const svgReq = new NextRequest('https://catedraldecolatina.org.br/api/historia/sugestoes', {
    method: 'POST',
    headers: { 'x-forwarded-for': '198.51.100.13' },
    body: svgForm,
  });
  const svgRes = await historySuggestionPost(svgReq);
  assert.equal(svgRes.status, 400);

  // Caso 2: MIME declarado como image/png, mas conteúdo HTML/SVG (magic bytes inválidos)
  const spoofForm = new FormData();
  spoofForm.set('category', 'patrimonio');
  spoofForm.set('suggestion_text', 'Registro fotográfico da fachada antiga da Catedral.');
  spoofForm.set(
    'attachment',
    new File(['<html><script>alert(1)</script></html>'], 'fake.png', {
      type: 'image/png',
    })
  );

  const spoofReq = new NextRequest('https://catedraldecolatina.org.br/api/historia/sugestoes', {
    method: 'POST',
    headers: { 'x-forwarded-for': '198.51.100.14' },
    body: spoofForm,
  });
  const spoofRes = await historySuggestionPost(spoofReq);
  assert.equal(spoofRes.status, 400);
});

test('GET e PATCH /api/admin/historia/sugestoes bloqueiam chamadas anônimas com HTTP 401', async () => {
  const getReq = new NextRequest('https://ecclesiamapp.com.br/api/admin/historia/sugestoes');
  const getRes = await adminHistorySuggestionsGet(getReq);
  assert.equal(getRes.status, 401);

  const patchReq = new NextRequest('https://ecclesiamapp.com.br/api/admin/historia/sugestoes', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: '00000000-0000-0000-0000-000000000001', status: 'aplicada' }),
  });
  const patchRes = await adminHistorySuggestionsPatch(patchReq);
  assert.equal(patchRes.status, 401);
});

test('GET /api/admin/emails bloqueia chamadas anônimas sem sessão JWT com HTTP 401', async () => {
  const req = new NextRequest('https://ecclesiamapp.com.br/api/admin/emails');
  const res = await adminEmailsGet(req);
  assert.equal(res.status, 401);
});
