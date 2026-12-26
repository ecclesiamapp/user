import { NextResponse, type NextRequest } from 'next/server';
import { createMiddlewareSupabaseClient } from '@/lib/security/serverAuth';
import {
  PILOT_GATE_COOKIE_NAME,
  isStagingGateHost,
  verifyPilotGateToken,
} from '@/lib/security/pilotGate';

const SAAS_LOGIN_DOMAIN = 'https://ecclesiamapp.com.br';

function isPilotGateExemptPath(pathname: string): boolean {
  return (
    pathname === '/acesso-piloto' ||
    pathname.startsWith('/api/pilot-access') ||
    pathname === '/api/healthz' ||
    pathname === '/robots.txt' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js'
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  )
    .split(',')[0]
    .trim()
    .toLowerCase();

  const isEcclesiamSaasDomain =
    host.includes('ecclesiamapp.com.br') || host.startsWith('admin.');
  const isParishPublicDomain = host.includes('catedraldecolatina.org.br');

  // 0. Trava de Pré-Lançamento (Staging Gate) em portal.catedraldecolatina.org.br e *.vercel.app
  // Comportamento fail-closed: bloqueia por padrão nesses hosts, a menos que PILOT_GATE_DISABLED=true.
  const stagingGateSecret = process.env.STAGING_GATE_PASSWORD || '';
  const pilotGateDisabled = process.env.PILOT_GATE_DISABLED === 'true';
  const requiresPilotGate = !pilotGateDisabled && isStagingGateHost(host);

  if (requiresPilotGate && !isPilotGateExemptPath(pathname)) {
    const gateCookie = request.cookies.get(PILOT_GATE_COOKIE_NAME)?.value;
    const isAuthorized = Boolean(stagingGateSecret)
      ? await verifyPilotGateToken(gateCookie, stagingGateSecret)
      : false;

    if (!isAuthorized) {
      if (pathname.startsWith('/api/')) {
        const apiRes = NextResponse.json(
          { error: 'Acesso restrito ao ambiente de homologação.' },
          { status: 401 }
        );
        apiRes.headers.set('X-Robots-Tag', 'noindex, nofollow');
        return apiRes;
      }

      const gateUrl = new URL('/acesso-piloto', request.url);
      if (pathname !== '/') {
        gateUrl.searchParams.set('next', pathname);
      }
      const redirectRes = NextResponse.redirect(gateUrl);
      redirectRes.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return redirectRes;
    }
  }

  // 1. No domínio público da Paróquia (ex: catedraldecolatina.org.br):
  // Bloquear qualquer acesso a /admin ou /login e enviar para o domínio SaaS ecclesiamapp.com.br
  if (
    isParishPublicDomain &&
    (pathname.startsWith('/admin') || pathname.startsWith('/login'))
  ) {
    return NextResponse.redirect(new URL('/login', SAAS_LOGIN_DOMAIN));
  }

  let response = NextResponse.next({ request });
  let authenticatedUser = null;

  const isProtectedAdminPage = pathname.startsWith('/admin');
  const isProtectedApi =
    pathname.startsWith('/api/admin') ||
    pathname === '/api/upload' ||
    pathname.startsWith('/api/upload/');
  const needsAuthCheck =
    isProtectedAdminPage ||
    isProtectedApi ||
    (isEcclesiamSaasDomain && (pathname === '/' || pathname === '/login'));

  if (needsAuthCheck) {
    try {
      const supabase = createMiddlewareSupabaseClient(
        request,
        () => response,
        (nextRes) => {
          response = nextRes;
        }
      );
      const {
        data: { user },
      } = await supabase.auth.getUser();
      authenticatedUser = user;
    } catch (err) {
      console.error('[proxy] Falha ao validar sessão Supabase:', err);
      authenticatedUser = null;
    }
  }

  // 2. No domínio SaaS (ecclesiamapp.com.br):
  // A raiz (/) é exclusivamente a porta de entrada das paróquias clientes (Login ou Dashboard)
  // e /login redireciona para /admin caso o usuário já esteja autenticado.
  if (isEcclesiamSaasDomain && pathname === '/') {
    const destination = authenticatedUser ? '/admin' : '/login';
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (isEcclesiamSaasDomain && pathname === '/login' && authenticatedUser) {
    const rawNext = request.nextUrl.searchParams.get('next');
    const safeNext =
      rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
        ? rawNext
        : '/admin';
    return NextResponse.redirect(new URL(safeNext, request.url));
  }

  // 3. Proteção Server-Side de todas as rotas de API administrativas (/api/admin/** e /api/upload)
  if (isProtectedApi && !authenticatedUser) {
    return NextResponse.json(
      { error: 'Sessão administrativa não autenticada.' },
      { status: 401 }
    );
  }

  // 4. Proteção Server-Side de todas as rotas /admin/*
  if (isProtectedAdminPage && !authenticatedUser) {
    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/admin') {
      loginUrl.searchParams.set('next', pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (requiresPilotGate) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  matcher: [
    '/api/admin/:path*',
    '/api/upload',
    '/api/upload/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|sw.js|images|icons|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};

