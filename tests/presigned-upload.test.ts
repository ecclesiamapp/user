import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import {
  buildSafeStoragePath,
  validatePresignRequest,
} from '@/lib/security/uploadValidation';

test('validatePresignRequest aceita imagem 8 MB e PDF 20 MB para envio direto (acima dos 4.5 MB da Vercel)', () => {
  const imgResult = validatePresignRequest({
    filename: 'catedral-natal-2026.webp',
    contentType: 'image/webp',
    sizeBytes: 8 * 1024 * 1024,
    bucket: 'galleries',
  });
  assert.equal(imgResult.ok, true);
  if (imgResult.ok) {
    assert.equal(imgResult.mimeType, 'image/webp');
    assert.equal(imgResult.bucket, 'galleries');
  }

  const pdfResult = validatePresignRequest({
    filename: 'folheto-missa-do-galo-2026.pdf',
    contentType: 'application/pdf',
    sizeBytes: 20 * 1024 * 1024,
    bucket: 'booklets',
  });
  assert.equal(pdfResult.ok, true);
});

test('validatePresignRequest bloqueia extensões XSS, buckets inválidos e tamanhos acima do limite direto', () => {
  const svgRes = validatePresignRequest({
    filename: 'payload.svg',
    contentType: 'image/svg+xml',
    sizeBytes: 1024,
    bucket: 'parish-media',
  });
  assert.equal(svgRes.ok, false);

  const badBucket = validatePresignRequest({
    filename: 'foto.jpg',
    contentType: 'image/jpeg',
    sizeBytes: 1024,
    bucket: 'private-secrets',
  });
  assert.equal(badBucket.ok, false);

  const hugeImage = validatePresignRequest({
    filename: 'raw.png',
    contentType: 'image/png',
    sizeBytes: 12 * 1024 * 1024,
    bucket: 'galleries',
  });
  assert.equal(hugeImage.ok, false);
  if (!hugeImage.ok) assert.equal(hugeImage.status, 413);

  const hugePdf = validatePresignRequest({
    filename: 'missal-completo.pdf',
    contentType: 'application/pdf',
    sizeBytes: 30 * 1024 * 1024,
    bucket: 'booklets',
  });
  assert.equal(hugePdf.ok, false);
  if (!hugePdf.ok) assert.equal(hugePdf.status, 413);
});

test('buildSafeStoragePath neutraliza path traversal e caracteres inválidos', () => {
  const safePath = buildSafeStoragePath('../../segredos/natal', '../../../Folheto Natal 2026!.pdf');
  assert.ok(!safePath.includes('..'));
  assert.ok(safePath.startsWith('segredos/natal/'));
  assert.ok(safePath.endsWith('-folheto-natal-2026-.pdf') || safePath.endsWith('.pdf'));
});

test('proxy bloqueia chamada anônima em /api/upload/presign com HTTP 401 JSON', async () => {
  const req = new NextRequest('https://ecclesiamapp.com.br/api/upload/presign', {
    method: 'POST',
    headers: { host: 'ecclesiamapp.com.br', 'content-type': 'application/json' },
  });
  const res = await proxy(req);
  assert.equal(res.status, 401);
});
