import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return '/admin';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/admin';
  return trimmed;
}

/**
 * GET /api/auth/callback
 * Troca o código PKCE (?code=...) ou token_hash por uma sessão JWT válida nos cookies SSR
 * e redireciona para o painel administrativo (/admin).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const nextPath = sanitizeNextPath(searchParams.get('next'));

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
    console.error('[auth/callback] exchangeCodeForSession error:', error.message);
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
    console.error('[auth/callback] verifyOtp error:', error.message);
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('error', 'link_expired');
  return NextResponse.redirect(loginUrl);
}
