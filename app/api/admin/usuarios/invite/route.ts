import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { requireAuthenticatedAdmin, recordServerAuditEvent } from '@/lib/security/serverAuth';
import { checkServerRateLimit, extractClientIp, recordServerRateLimitFailure } from '@/lib/security/rateLimit';
import { sendUserInviteEmail } from '@/lib/notifications/sendUserInviteEmail';

export const dynamic = 'force-dynamic';

const INVITE_RATE_CFG = {
  maxAttempts: 20,
  windowMs: 10 * 60 * 1000,
  lockoutMs: 5 * 60 * 1000,
};

function formatRoleLabel(role: string, communityName?: string | null): string {
  switch (role) {
    case 'superadmin':
      return 'Superadmin';
    case 'paroco':
      return 'Pároco';
    case 'vigario':
      return 'Vigário Paroquial';
    case 'secretaria':
      return 'Secretaria Paroquial';
    case 'pascom':
      return 'PASCOM';
    case 'coordenador_ceb':
      return communityName ? `Coordenador(a) — ${communityName}` : 'Coordenador(a) de Comunidade';
    default:
      return 'Colaborador Paroquial';
  }
}

function resolveSaasAdminBaseUrl(req: NextRequest): string {
  const origin = req.nextUrl.origin.replace(/\/+$/, '');
  if (
    origin.includes('localhost') ||
    origin.includes('127.0.0.1') ||
    origin.includes('ecclesiamapp.com.br') ||
    origin.endsWith('.vercel.app')
  ) {
    return origin;
  }
  return 'https://ecclesiamapp.com.br';
}

/**
 * POST /api/admin/usuarios/invite
 * Gera link seguro de primeiro acesso/definição de senha e envia convite por e-mail via Resend.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'vigario', 'secretaria'],
  });
  if (!auth.ok) return auth.response;

  const clientIp = extractClientIp(req.headers);
  const rateKey = `user-invite:${auth.user.id}:${clientIp}`;
  const limit = checkServerRateLimit(rateKey, INVITE_RATE_CFG);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Muitos convites enviados em sequência. Aguarde ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }
  recordServerRateLimitFailure(rateKey, INVITE_RATE_CFG);

  const body = (await req.json().catch(() => null)) as { userProfileId?: string } | null;
  const userProfileId = typeof body?.userProfileId === 'string' ? body.userProfileId.trim() : '';

  if (!userProfileId) {
    return NextResponse.json({ error: 'Identificador do colaborador é obrigatório.' }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const { data: target, error: targetErr } = await adminClient
    .from('user_profiles')
    .select('id, user_id, name, email, role, status, parish_id, community_id')
    .eq('id', userProfileId)
    .maybeSingle();

  if (targetErr || !target) {
    return NextResponse.json({ error: 'Colaborador não encontrado.' }, { status: 404 });
  }

  const isSuperadmin = auth.role === 'superadmin';
  if (!isSuperadmin && auth.parishId && target.parish_id && target.parish_id !== auth.parishId) {
    return NextResponse.json({ error: 'Acesso negado para colaborador de outra paróquia.' }, { status: 403 });
  }
  if (!isSuperadmin && target.role === 'superadmin') {
    return NextResponse.json({ error: 'Apenas Superadmin pode convidar este perfil.' }, { status: 403 });
  }
  if (target.status !== 'ativo') {
    return NextResponse.json(
      { error: 'Apenas colaboradores com status Ativo podem receber o convite por e-mail.' },
      { status: 400 }
    );
  }
  if (!target.email) {
    return NextResponse.json({ error: 'Colaborador sem e-mail cadastrado.' }, { status: 400 });
  }

  // Buscar dados white-label da paróquia e comunidade
  let parishName = 'Secretaria Paroquial';
  if (target.parish_id) {
    const { data: parish } = await adminClient
      .from('parishes')
      .select('name')
      .eq('id', target.parish_id)
      .maybeSingle();
    if (parish?.name) parishName = parish.name;
  }

  let communityName: string | null = null;
  if (target.community_id) {
    const { data: comm } = await adminClient
      .from('communities')
      .select('name')
      .eq('id', target.community_id)
      .maybeSingle();
    if (comm?.name) communityName = comm.name;
  }

  const baseUrl = resolveSaasAdminBaseUrl(req);
  const loginUrl = `${baseUrl}/login`;
  let actionLink: string | null = null;

  try {
    if (!target.user_id) {
      const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.generateLink({
        type: 'invite',
        email: target.email,
        options: {
          redirectTo: `${baseUrl}/api/auth/callback?next=%2Fadmin`,
          data: {
            full_name: target.name,
            parish_id: target.parish_id,
          },
        },
      });

      if (!inviteErr && inviteData?.properties?.action_link) {
        actionLink = inviteData.properties.action_link;
        if (inviteData.user?.id) {
          await adminClient
            .from('user_profiles')
            .update({ user_id: inviteData.user.id })
            .eq('id', target.id)
            .is('user_id', null);
        }
      }
    }

    if (!actionLink) {
      const { data: recData, error: recErr } = await adminClient.auth.admin.generateLink({
        type: 'recovery',
        email: target.email,
        options: {
          redirectTo: `${baseUrl}/api/auth/callback?next=${encodeURIComponent('/admin?reset=1')}`,
        },
      });

      if (!recErr && recData?.properties?.action_link) {
        actionLink = recData.properties.action_link;
        if (!target.user_id && recData.user?.id) {
          await adminClient
            .from('user_profiles')
            .update({ user_id: recData.user.id })
            .eq('id', target.id)
            .is('user_id', null);
        }
      }
    }
  } catch (linkErr) {
    console.warn('[user-invite] Falha ao gerar action_link no Supabase Auth:', linkErr);
  }

  const emailResult = await sendUserInviteEmail({
    to: target.email,
    recipientName: target.name,
    roleLabel: formatRoleLabel(target.role, communityName),
    parishName,
    loginUrl,
    actionLink,
    communityName,
  });

  if (!emailResult.success) {
    return NextResponse.json(
      { error: emailResult.error || 'Falha ao enviar o e-mail de convite.' },
      { status: 502 }
    );
  }

  await recordServerAuditEvent({
    parishId: target.parish_id || auth.parishId,
    userProfileId: auth.profile.id,
    email: auth.user.email || auth.profile.email,
    role: auth.role,
    eventType: 'password_reset_requested',
    metadata: {
      action: 'user_invite_email_sent',
      targetProfileId: target.id,
      targetEmail: target.email,
      simulated: Boolean(emailResult.simulated),
    },
  });

  return NextResponse.json({
    ok: true,
    email: target.email,
    simulated: Boolean(emailResult.simulated),
    messageId: emailResult.messageId || null,
  });
}
