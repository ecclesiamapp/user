/**
 * 🔒 Proteção Criptográfica de Pré-Lançamento (Staging / Homologação Piloto)
 * Ecclesiam App — Catedral de Colatina
 *
 * Protege `portal.catedraldecolatina.org.br` e `*.vercel.app` com senha única via
 * variável `STAGING_GATE_PASSWORD`, emitindo cookie HttpOnly assinado em HMAC-SHA256
 * (compatível com Web Crypto API em Edge e Node.js).
 */

export const PILOT_GATE_COOKIE_NAME =
  process.env.NODE_ENV === 'production'
    ? '__Host-cathedral_pilot_gate'
    : 'cathedral_pilot_gate';
export const PILOT_GATE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

const encoder = new TextEncoder();

/**
 * Identifica hosts de homologação/piloto que devem passar pela trava quando
 * STAGING_GATE_PASSWORD estiver configurada.
 * Domínios públicos finais (catedraldecolatina.org.br raiz), SaaS admin (ecclesiamapp.com.br)
 * e localhost permanecem fora dessa trava.
 */
export function isStagingGateHost(rawHost: string | null | undefined): boolean {
  const host = (rawHost || '').toLowerCase().split(':')[0].trim();
  if (!host) return false;
  if (host === 'localhost' || host === '127.0.0.1') return false;

  return (
    host === 'portal.catedraldecolatina.org.br' ||
    host.endsWith('.vercel.app')
  );
}

/**
 * Comparação em tempo constante para mitigar timing attacks.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function signPayloadHmac(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createPilotGateToken(
  secret: string,
  expiresAtMs: number = Date.now() + PILOT_GATE_TTL_MS
): Promise<string> {
  const payload = String(expiresAtMs);
  const sig = await signPayloadHmac(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyPilotGateToken(
  token: string | undefined | null,
  secret: string,
  nowMs: number = Date.now()
): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payload, providedSig] = parts;
  if (!/^\d+$/.test(payload) || !/^[0-9a-f]{64}$/i.test(providedSig)) {
    return false;
  }

  const expiresAtMs = Number(payload);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) {
    return false;
  }

  const expectedSig = await signPayloadHmac(payload, secret);
  return constantTimeEqual(providedSig.toLowerCase(), expectedSig.toLowerCase());
}

/**
 * Token Multi-Tenant para Gate de Homologação por Paróquia:
 * Formato: `${expiresAtMs}.${parishId}.${version}.${hmacSha256}`
 * Quando o Super Admin altera a senha ou alterna o gate, `version` incrementa
 * e invalida imediatamente sessões anteriores.
 */
export async function createTenantGateToken(
  secret: string,
  parishId: string,
  version: number,
  expiresAtMs: number = Date.now() + PILOT_GATE_TTL_MS
): Promise<string> {
  const payload = `${expiresAtMs}.${parishId}.${version}`;
  const sig = await signPayloadHmac(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyTenantGateToken(
  token: string | undefined | null,
  secret: string,
  expectedParishId: string,
  expectedVersion: number,
  nowMs: number = Date.now()
): Promise<boolean> {
  if (!token || !secret || !expectedParishId) return false;
  const parts = token.split('.');
  if (parts.length !== 4) return false;

  const [expiresStr, parishId, versionStr, providedSig] = parts;
  if (
    !/^\d+$/.test(expiresStr) ||
    !/^\d+$/.test(versionStr) ||
    !/^[0-9a-f]{64}$/i.test(providedSig)
  ) {
    return false;
  }

  if (parishId !== expectedParishId) return false;
  if (Number(versionStr) !== expectedVersion) return false;

  const expiresAtMs = Number(expiresStr);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) {
    return false;
  }

  const payload = `${expiresStr}.${parishId}.${versionStr}`;
  const expectedSig = await signPayloadHmac(payload, secret);
  return constantTimeEqual(providedSig.toLowerCase(), expectedSig.toLowerCase());
}
