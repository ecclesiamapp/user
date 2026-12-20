import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  checkDistributedRateLimit,
  extractClientIp,
  resetDistributedRateLimit,
} from '@/lib/security/rateLimit';
import {
  recordServerAuditEvent,
  resolveProfileForAuthUser,
  sanitizeUserProfile,
} from '@/lib/security/serverAuth';
import type { Parish } from '@/types';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      factorId?: string;
      code?: string;
    } | null;

    const factorId = (body?.factorId || '').trim();
    const code = (body?.code || '').replace(/\D/g, '').trim();

    if (!factorId || code.length !== 6) {
      return NextResponse.json(
        { ok: false, error: 'Informe o código de 6 dígitos do seu aplicativo autenticador.' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return NextResponse.json(
        { ok: false, error: 'Sessão expirada. Faça login novamente com e-mail e senha.' },
        { status: 401 }
      );
    }

    const clientIp = extractClientIp(request.headers);
    const mfaRate = await checkDistributedRateLimit(`mfa:${user.id}::${clientIp}`, {
      maxAttempts: 8,
      windowMs: 10 * 60 * 1000,
      lockoutMs: 5 * 60 * 1000,
    });

    if (!mfaRate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Muitas tentativas de verificação 2FA. Aguarde ${Math.ceil(
            mfaRate.retryAfterSeconds / 60
          )} minuto(s) e tente novamente.`,
        },
        { status: 429 }
      );
    }

    const { error: mfaErr } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });

    if (mfaErr) {
      return NextResponse.json(
        { ok: false, error: 'Código 2FA inválido ou expirado. Tente o próximo código do autenticador.' },
        { status: 401 }
      );
    }

    const profile = await resolveProfileForAuthUser(user, supabase);
    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { ok: false, error: 'Perfil administrativo não encontrado.' },
        { status: 403 }
      );
    }

    let parish: Parish | null = null;
    if (profile.parish_id) {
      const reader = hasServiceRoleKey() ? createAdminClient() : supabase;
      const { data: parishData } = await reader
        .from('parishes')
        .select('*')
        .eq('id', profile.parish_id)
        .maybeSingle();
      parish = (parishData as Parish) ?? null;
    }

    const writer = hasServiceRoleKey() ? createAdminClient() : supabase;
    await writer
      .from('user_profiles')
      .update({ last_sign_in_at: new Date().toISOString() })
      .eq('id', profile.id);

    const userAgent = request.headers.get('user-agent');
    const cleanEmail = (profile.email || user.email || '').trim().toLowerCase();

    await Promise.all([
      resetDistributedRateLimit(`login:${cleanEmail}::${clientIp}`),
      resetDistributedRateLimit(`login-account:${cleanEmail}`),
      resetDistributedRateLimit(`mfa:${user.id}::${clientIp}`),
    ]);

    await recordServerAuditEvent({
      email: cleanEmail,
      eventType: 'login_success',
      parishId: profile.parish_id ?? null,
      userProfileId: profile.id,
      role: profile.role,
      ipHint: clientIp,
      userAgent,
      metadata: { mfaVerified: true },
    });

    return NextResponse.json({
      ok: true,
      profile: sanitizeUserProfile(profile),
      parish,
    });
  } catch (err) {
    console.error('[auth/mfa/verify] Erro interno:', err);
    return NextResponse.json(
      { ok: false, error: 'Erro interno ao validar o código 2FA.' },
      { status: 500 }
    );
  }
}
