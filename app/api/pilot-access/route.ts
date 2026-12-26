import { NextRequest, NextResponse } from 'next/server';
import {
  PILOT_GATE_COOKIE_NAME,
  PILOT_GATE_TTL_MS,
  constantTimeEqual,
  createPilotGateToken,
} from '@/lib/security/pilotGate';
import {
  checkServerRateLimit,
  extractClientIp,
  recordServerRateLimitFailure,
  resetServerRateLimit,
} from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

const PILOT_GATE_RATE_CFG = {
  maxAttempts: 5,
  windowMs: 5 * 60 * 1000,
  lockoutMs: 10 * 60 * 1000,
};

function sanitizeNextPath(raw: unknown): string {
  if (typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  if (trimmed.startsWith('/acesso-piloto')) return '/';
  return trimmed;
}

export async function POST(req: NextRequest) {
  try {
    const expectedSecret = process.env.STAGING_GATE_PASSWORD || '';
    if (!expectedSecret) {
      return NextResponse.json(
        {
          error:
            'Ambiente de homologação protegido, mas a variável STAGING_GATE_PASSWORD não está configurada na Vercel.',
        },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(req.headers);
    const rateKey = `pilot-gate:${clientIp}`;
    const limit = checkServerRateLimit(rateKey, PILOT_GATE_RATE_CFG);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Muitas tentativas incorretas. Aguarde ${limit.retryAfterSeconds}s para tentar novamente.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const submittedPassword =
      typeof body?.password === 'string' ? body.password : '';
    const redirectTo = sanitizeNextPath(body?.next);

    if (!submittedPassword) {
      return NextResponse.json(
        { error: 'Informe a senha de acesso ao ambiente piloto.' },
        { status: 400 }
      );
    }

    if (!constantTimeEqual(submittedPassword, expectedSecret)) {
      const failState = recordServerRateLimitFailure(rateKey, PILOT_GATE_RATE_CFG);
      return NextResponse.json(
        {
          error: failState.allowed
            ? `Senha incorreta. Tentativas restantes: ${failState.remainingAttempts}.`
            : `Muitas tentativas incorretas. Aguarde ${failState.retryAfterSeconds}s.`,
        },
        { status: 401 }
      );
    }

    resetServerRateLimit(rateKey);

    const token = await createPilotGateToken(expectedSecret);
    const response = NextResponse.json({ ok: true, redirectTo });

    response.cookies.set(PILOT_GATE_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(PILOT_GATE_TTL_MS / 1000),
    });

    return response;
  } catch (err) {
    console.error('[api/pilot-access] Erro ao validar senha do piloto:', err);
    return NextResponse.json(
      { error: 'Erro interno ao validar o acesso piloto.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(PILOT_GATE_COOKIE_NAME);
  return response;
}
