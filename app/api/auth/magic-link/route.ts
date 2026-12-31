import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { sendAuthLinkEmail } from '@/lib/notifications/sendAuthLinkEmail';
import {
  checkServerRateLimit,
  extractClientIp,
  recordServerRateLimitFailure,
} from '@/lib/security/rateLimit';
import { recordServerAuditEvent } from '@/lib/security/serverAuth';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { createClient } from '@/utils/supabase/server';

const RATE_CFG = {
  maxAttempts: 5,
  windowMs: 10 * 60 * 1000,
  lockoutMs: 5 * 60 * 1000,
};

function resolveSafeRedirectBase(request: NextRequest): string {
  const origin = request.nextUrl.origin.replace(/\/+$/, '');
  if (
    origin.includes('localhost') ||
    origin.includes('127.0.0.1') ||
    origin.includes('ecclesiamapp.com.br') ||
    origin.includes('catedraldecolatina.org.br') ||
    origin.endsWith('.vercel.app')
  ) {
    return origin;
  }
  return 'https://ecclesiamapp.com.br';
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      mode?: 'magic' | 'reset';
    } | null;

    const cleanEmail = (body?.email || '').trim().toLowerCase();
    const mode = body?.mode === 'reset' ? 'reset' : 'magic';

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'Informe um e-mail válido.' },
        { status: 400 }
      );
    }

    const clientIp = extractClientIp(request.headers);
    const rateKey = `magic:${cleanEmail}::${clientIp}`;
    const rateStatus = checkServerRateLimit(rateKey, RATE_CFG);

    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Muitas solicitações seguidas. Aguarde alguns minutos e tente novamente.',
        },
        { status: 429 }
      );
    }

    recordServerRateLimitFailure(rateKey, RATE_CFG);

    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const UNIFORM_SUCCESS_MSG =
      mode === 'reset'
        ? 'Se o e-mail estiver ativo no sistema, você receberá as instruções de redefinição em instantes.'
        : 'Se o e-mail estiver ativo no sistema, você receberá um link de acesso em instantes.';

    const redirectBase = resolveSafeRedirectBase(request);
    const redirectTo =
      mode === 'reset'
        ? `${redirectBase}/api/auth/callback?next=${encodeURIComponent('/admin?reset=1')}`
        : `${redirectBase}/api/auth/callback?next=%2Fadmin`;

    // [HARDENED] SEC-006: Evita enumeração de contas/status retornando resposta uniforme
    if (hasServiceRoleKey()) {
      const adminClient = createAdminClient();
      const { data: profile } = await adminClient
        .from('user_profiles')
        .select('id, name, status, parish_id, role')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (!profile || profile.status !== 'ativo') {
        return NextResponse.json({ ok: true, message: UNIFORM_SUCCESS_MSG });
      }

      let parishName = 'Secretaria Paroquial';
      let logoUrl: string | null = null;
      let primaryColor: string | null = null;

      if (profile.parish_id) {
        const { data: parish } = await adminClient
          .from('parishes')
          .select('name, logo_url, primary_color, brand_identity')
          .eq('id', profile.parish_id)
          .maybeSingle();

        if (parish?.name) parishName = parish.name;
        const brandIdentity = parish?.brand_identity as
          | { logos?: { main_url?: string }; colors?: { primary?: string } }
          | null
          | undefined;
        logoUrl = brandIdentity?.logos?.main_url || parish?.logo_url || null;
        primaryColor = brandIdentity?.colors?.primary || parish?.primary_color || null;
      }

      const { data: linkData, error: linkErr } = await adminClient.auth.admin.generateLink({
        type: mode === 'reset' ? 'recovery' : 'magiclink',
        email: cleanEmail,
        options: { redirectTo },
      });

      const actionLink = linkData?.properties?.action_link;
      if (!linkErr && actionLink) {
        const emailRes = await sendAuthLinkEmail({
          to: cleanEmail,
          mode,
          actionLink,
          parishName,
          recipientName: profile.name,
          logoUrl,
          primaryColor,
        });

        if (emailRes.success) {
          if (mode === 'reset') {
            await recordServerAuditEvent({
              email: cleanEmail,
              eventType: 'password_reset_requested',
              ipHint: clientIp,
              userAgent: request.headers.get('user-agent'),
            });
          }

          return NextResponse.json({
            ok: true,
            message: UNIFORM_SUCCESS_MSG,
          });
        }
      } else if (linkErr) {
        console.error('[auth/magic-link] generateLink:', linkErr.message);
      }
    }

    if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo,
      });
      if (error) {
        console.error('[auth/magic-link] resetPasswordForEmail:', error.message);
      } else {
        await recordServerAuditEvent({
          email: cleanEmail,
          eventType: 'password_reset_requested',
          ipHint: clientIp,
          userAgent: request.headers.get('user-agent'),
        });
      }

      return NextResponse.json({
        ok: true,
        message: UNIFORM_SUCCESS_MSG,
      });
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: hasServiceRoleKey(),
      },
    });

    if (error) {
      console.error('[auth/magic-link] signInWithOtp:', error.message);
    }

    return NextResponse.json({
      ok: true,
      message: UNIFORM_SUCCESS_MSG,
    });
  } catch (err) {
    console.error('[auth/magic-link] Erro interno:', err);
    return NextResponse.json(
      { ok: false, error: 'Erro interno ao processar solicitação.' },
      { status: 500 }
    );
  }
}

