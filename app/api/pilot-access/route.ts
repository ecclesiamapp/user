import { NextRequest, NextResponse } from 'next/server';
import {
  PILOT_GATE_COOKIE_NAME,
  PILOT_GATE_TTL_MS,
  createPilotGateToken,
  createTenantGateToken,
} from '@/lib/security/pilotGate';
import {
  checkServerRateLimit,
  extractClientIp,
  recordServerRateLimitFailure,
  resetServerRateLimit,
} from '@/lib/security/rateLimit';
import {
  getGateHmacSecret,
  resolveStagingGateByHost,
  verifyStagingGatePasswordForHost,
} from '@/lib/security/stagingGateService';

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

function extractRequestHost(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-host') ||
    req.headers.get('host') ||
    ''
  );
}

export async function GET(req: NextRequest) {
  try {
    const host = extractRequestHost(req);
    const gate = await resolveStagingGateByHost(host, { bypassCache: true });

    if (!gate) {
      return NextResponse.json({
        ok: true,
        gate: {
          parishName: 'Catedral do Sagrado Coração de Jesus',
          primaryColor: '#6a1216',
          logoUrl: null,
          gateEnabled: true,
          badgeText: 'Ambiente de Homologação',
          title: 'Catedral do Sagrado Coração de Jesus',
          subtitle:
            'Novo portal em fase final de implantação para a Solenidade do Natal 2026. Acesso restrito à equipe pastoral e comunicação.',
          buttonText: 'Acessar Portal Piloto',
          footerText: 'Diocese de Colatina • Acesso protegido',
        },
      });
    }

    return NextResponse.json({
      ok: true,
      gate: {
        parishName: gate.parishName,
        primaryColor: gate.primaryColor,
        logoUrl: gate.logoUrl,
        gateEnabled: gate.gateEnabled,
        badgeText: gate.badgeText,
        title: gate.title,
        subtitle: gate.subtitle,
        buttonText: gate.buttonText,
        footerText: gate.footerText,
      },
    });
  } catch (err) {
    console.error('[api/pilot-access] Erro ao carregar configuração pública do gate:', err);
    return NextResponse.json(
      { error: 'Erro ao carregar configuração do acesso.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const host = extractRequestHost(req);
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
        { error: 'Informe a senha de acesso ao ambiente de homologação.' },
        { status: 400 }
      );
    }

    const verification = await verifyStagingGatePasswordForHost(
      host,
      submittedPassword
    );

    if (!verification.configured) {
      return NextResponse.json(
        {
          error:
            'Ambiente de homologação protegido, mas nenhuma senha foi configurada no Super Admin ou na variável STAGING_GATE_PASSWORD.',
        },
        { status: 503 }
      );
    }

    if (!verification.ok) {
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

    const hmacSecret = getGateHmacSecret();
    const token = verification.gate
      ? await createTenantGateToken(
          hmacSecret,
          verification.gate.parishId,
          verification.gate.gateVersion
        )
      : await createPilotGateToken(
          process.env.STAGING_GATE_PASSWORD || hmacSecret
        );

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
