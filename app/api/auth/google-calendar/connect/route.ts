import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import { signOAuthState } from '@/lib/google-calendar/crypto';
import {
  buildGoogleAuthUrl,
  isGoogleCalendarConfigured,
} from '@/lib/google-calendar/service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/google-calendar/connect?clergyId=...&parishId=...
 * Inicia o fluxo OAuth 2.0 do Google Calendar em 1 clique para um sacerdote.
 */
export async function GET(req: NextRequest) {
  const clergyId = req.nextUrl.searchParams.get('clergyId')?.trim();
  const requestedParishId = req.nextUrl.searchParams.get('parishId')?.trim() || null;

  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'secretaria'],
    requestedParishId,
  });
  if (!auth.ok) return auth.response;

  const origin = req.nextUrl.origin;

  if (!isGoogleCalendarConfigured()) {
    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=not_configured`
    );
  }

  const parishId = requestedParishId || auth.parishId;
  if (!clergyId || !parishId) {
    return NextResponse.redirect(
      `${origin}/admin/secretaria?tab=clero&gcal=missing_params`
    );
  }

  const state = signOAuthState({
    parishId,
    clergyId,
    userId: auth.user.id,
    exp: Date.now() + 10 * 60 * 1000,
  });

  const authUrl = buildGoogleAuthUrl({ origin, state });
  return NextResponse.redirect(authUrl);
}
