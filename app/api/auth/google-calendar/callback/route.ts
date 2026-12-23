import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { encryptToken, verifyOAuthState } from '@/lib/google-calendar/crypto';
import {
  exchangeCodeForTokens,
  fetchGoogleUserEmail,
  getGoogleRedirectUri,
} from '@/lib/google-calendar/service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/google-calendar/callback
 * Recebe o código OAuth do Google, cifra os tokens e salva na tabela clergy_google_calendars.
 */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get('code');
  const stateParam = req.nextUrl.searchParams.get('state');
  const errorParam = req.nextUrl.searchParams.get('error');

  if (errorParam || !code || !stateParam) {
    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=cancelled`
    );
  }

  const state = verifyOAuthState(stateParam);
  if (!state) {
    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=invalid_state`
    );
  }

  try {
    const redirectUri = getGoogleRedirectUri(origin);
    const tokens = await exchangeCodeForTokens({ code, redirectUri });
    const googleEmail = await fetchGoogleUserEmail(tokens.accessToken);

    const supabase = createAdminClient();
    const { data: existing } = await supabase
      .from('clergy_google_calendars')
      .select('id, refresh_token_encrypted')
      .eq('clergy_id', state.clergyId)
      .maybeSingle();

    const refreshEncrypted = tokens.refreshToken
      ? encryptToken(tokens.refreshToken)
      : existing?.refresh_token_encrypted || null;

    const payload = {
      parish_id: state.parishId,
      clergy_id: state.clergyId,
      google_email: googleEmail,
      calendar_id: 'primary',
      calendar_summary: googleEmail ? `Agenda Principal (${googleEmail})` : 'Agenda Principal',
      access_token_encrypted: encryptToken(tokens.accessToken),
      refresh_token_encrypted: refreshEncrypted,
      token_expires_at: tokens.expiresAt,
      sync_enabled: true,
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error: upsertErr } = await supabase
      .from('clergy_google_calendars')
      .upsert(payload, { onConflict: 'clergy_id' });

    if (upsertErr) {
      throw new Error(upsertErr.message);
    }

    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=connected&clergyId=${encodeURIComponent(state.clergyId)}`
    );
  } catch (err) {
    console.error('[Google Calendar Callback] Erro:', err);
    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=error`
    );
  }
}
