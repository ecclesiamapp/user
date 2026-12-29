import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import {
  DEFAULT_SAAS_ADMIN_URL,
  resolveSaasAdminBaseUrl,
} from '@/lib/notifications/sendUserInviteEmail';
import { CATEDRAL_PARISH_ID } from '@/lib/brand';
import { POST as inviteUserPost } from '@/app/api/admin/usuarios/invite/route';

test('resolveSaasAdminBaseUrl nunca usa domínio público da paróquia para links administrativos', () => {
  assert.equal(
    resolveSaasAdminBaseUrl('https://catedraldecolatina.org.br', ''),
    DEFAULT_SAAS_ADMIN_URL
  );
  assert.equal(
    resolveSaasAdminBaseUrl('https://portal.catedraldecolatina.org.br', ''),
    DEFAULT_SAAS_ADMIN_URL
  );
  assert.equal(
    resolveSaasAdminBaseUrl('http://localhost:3000', ''),
    'http://localhost:3000'
  );
  assert.equal(
    resolveSaasAdminBaseUrl('https://catedraldecolatina.org.br', 'https://admin.ecclesiamapp.com.br/'),
    'https://admin.ecclesiamapp.com.br'
  );
});

test('CATEDRAL_PARISH_ID mantém UUID oficial do tenant piloto', () => {
  assert.equal(CATEDRAL_PARISH_ID, 'c0000000-0000-0000-0000-000000000001');
});

test('POST /api/admin/usuarios/invite exige sessão autenticada (fail-closed 401/500)', async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'https://example.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'anon-test-key';

  const req = new NextRequest('https://ecclesiamapp.com.br/api/admin/usuarios/invite', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ userProfileId: '00000000-0000-0000-0000-000000000000' }),
  });

  const res = await inviteUserPost(req);
  assert.equal(res.status, 401);
});
