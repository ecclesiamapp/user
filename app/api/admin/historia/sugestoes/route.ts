import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { createClient } from '@/utils/supabase/server';
import type { UserRole } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED_ROLES: UserRole[] = [
  'superadmin',
  'paroco',
  'vigario',
  'secretaria',
  'pascom',
];

const ALLOWED_STATUSES = new Set(['pendente', 'em_analise', 'aplicada', 'arquivada']);

async function getDbClient() {
  if (hasServiceRoleKey()) return createAdminClient();
  const cookieStore = await cookies();
  return createClient(cookieStore);
}

export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const requestedParishId = req.nextUrl.searchParams.get('parishId');
  const targetParishId =
    auth.role === 'superadmin'
      ? requestedParishId || auth.parishId
      : auth.parishId;

  if (!targetParishId) {
    return NextResponse.json(
      { error: 'Paróquia não identificada para esta consulta.' },
      { status: 403 }
    );
  }

  const supabase = await getDbClient();
  const { data, error } = await supabase
    .from('parish_history_suggestions')
    .select('*')
    .eq('parish_id', targetParishId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('[admin/historia/sugestoes GET]', error.message);
    return NextResponse.json({ error: 'Falha ao listar sugestões.' }, { status: 500 });
  }

  const items = await Promise.all(
    (data || []).map(async (row: Record<string, unknown>) => {
      let attachment_url: string | null = null;
      if (typeof row.attachment_path === 'string' && row.attachment_path) {
        const { data: signed } = await supabase.storage
          .from('parish-media')
          .createSignedUrl(row.attachment_path, 3600);
        attachment_url = signed?.signedUrl || null;
      }
      return { ...row, attachment_url };
    })
  );

  return NextResponse.json({ items });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    parish_id?: string;
    status?: string;
    admin_note?: string;
  } | null;

  if (!body?.id || !body?.status || !ALLOWED_STATUSES.has(body.status)) {
    return NextResponse.json({ error: 'Dados inválidos para moderação.' }, { status: 400 });
  }

  const targetParishId =
    auth.role === 'superadmin'
      ? body.parish_id || auth.parishId
      : auth.parishId;

  if (!targetParishId) {
    return NextResponse.json({ error: 'Tenant inválido.' }, { status: 403 });
  }

  const supabase = await getDbClient();
  const { data, error } = await supabase
    .from('parish_history_suggestions')
    .update({
      status: body.status,
      admin_note: typeof body.admin_note === 'string' ? body.admin_note.trim().slice(0, 1000) : null,
      reviewed_by: auth.profile.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', body.id)
    .eq('parish_id', targetParishId)
    .select()
    .single();

  if (error) {
    console.error('[admin/historia/sugestoes PATCH]', error.message);
    return NextResponse.json({ error: 'Falha ao atualizar sugestão.' }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const id = req.nextUrl.searchParams.get('id');
  const requestedParishId = req.nextUrl.searchParams.get('parishId');
  const targetParishId =
    auth.role === 'superadmin'
      ? requestedParishId || auth.parishId
      : auth.parishId;

  if (!id || !targetParishId) {
    return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 });
  }

  const supabase = await getDbClient();
  const { error } = await supabase
    .from('parish_history_suggestions')
    .delete()
    .eq('id', id)
    .eq('parish_id', targetParishId);

  if (error) {
    console.error('[admin/historia/sugestoes DELETE]', error.message);
    return NextResponse.json({ error: 'Falha ao excluir sugestão.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
