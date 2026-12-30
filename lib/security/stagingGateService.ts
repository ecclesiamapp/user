import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { decryptGatePassword } from '@/lib/security/gateCrypto';
import { constantTimeEqual } from '@/lib/security/pilotGate';

export interface ResolvedStagingGate {
  parishId: string;
  parishName: string;
  diocese: string;
  primaryColor: string;
  logoUrl: string | null;
  gateEnabled: boolean;
  gateVersion: number;
  badgeText: string;
  title: string;
  subtitle: string;
  buttonText: string;
  footerText: string;
  stagingHosts: string[];
  hasCustomPassword: boolean;
}

interface ParishGateRow {
  parish_id: string;
  gate_enabled: boolean;
  staging_hosts: string[] | null;
  gate_password_encrypted: string | null;
  gate_version: number;
  gate_badge_text: string | null;
  gate_title: string | null;
  gate_subtitle: string | null;
  gate_button_text: string | null;
  gate_footer_text: string | null;
  gate_logo_url: string | null;
}

interface ParishRow {
  id: string;
  name: string;
  diocese: string;
  slug: string;
  logo_url: string | null;
  primary_color: string | null;
  custom_domain: string | null;
}

const CACHE_TTL_MS = 5_000;
const hostCache = new Map<string, { expiresAt: number; data: ResolvedStagingGate | null }>();

export function invalidateStagingGateCache(): void {
  hostCache.clear();
}

export function normalizeGateHost(rawHost: string | null | undefined): string {
  return (rawHost || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .split(':')[0];
}

export function getGateHmacSecret(): string {
  return (
    process.env.PILOT_GATE_HMAC_SECRET ||
    process.env.STAGING_GATE_PASSWORD ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  );
}

export function isGateDbConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && hasServiceRoleKey());
}

function buildResolvedGate(
  parish: ParishRow,
  gate?: ParishGateRow | null
): ResolvedStagingGate {
  const diocese = parish.diocese || 'Diocese de Colatina';
  return {
    parishId: parish.id,
    parishName: parish.name,
    diocese,
    primaryColor: parish.primary_color || '#6a1216',
    logoUrl: gate?.gate_logo_url || parish.logo_url || null,
    gateEnabled: gate ? Boolean(gate.gate_enabled) : false,
    gateVersion: gate?.gate_version ?? 1,
    badgeText: gate?.gate_badge_text || 'Ambiente de Homologação',
    title: gate?.gate_title || parish.name,
    subtitle:
      gate?.gate_subtitle ||
      'Portal em fase final de implantação. Acesso restrito à equipe pastoral e comunicação.',
    buttonText: gate?.gate_button_text || 'Acessar Portal Piloto',
    footerText: gate?.gate_footer_text || `${diocese} • Acesso protegido`,
    stagingHosts: Array.isArray(gate?.staging_hosts) ? gate.staging_hosts : [],
    hasCustomPassword: Boolean(gate?.gate_password_encrypted),
  };
}

function pickParishForHost(
  host: string,
  parishes: ParishRow[],
  gatesByParish: Map<string, ParishGateRow>
): ParishRow | null {
  if (parishes.length === 0) return null;

  // 1. Match exato em staging_hosts
  for (const parish of parishes) {
    const gate = gatesByParish.get(parish.id);
    const hosts = (gate?.staging_hosts || []).map((h) => normalizeGateHost(h));
    if (host && hosts.includes(host)) {
      return parish;
    }
  }

  // 2. Match exato em custom_domain da paróquia
  if (host) {
    const byDomain = parishes.find(
      (p) => p.custom_domain && normalizeGateHost(p.custom_domain) === host
    );
    if (byDomain) return byDomain;
  }

  // 3. Match de subdomínio <slug>.ecclesiamapp.com.br
  if (host.endsWith('.ecclesiamapp.com.br')) {
    const sub = host.replace('.ecclesiamapp.com.br', '');
    const bySlug = parishes.find((p) => p.slug?.toLowerCase() === sub);
    if (bySlug) return bySlug;
  }

  // 4. Fallback para *.vercel.app, localhost ou host genérico -> Paróquia Piloto / Catedral
  return (
    parishes.find((p) => p.id === 'c0000000-0000-0000-0000-000000000001') ||
    parishes.find((p) => p.slug?.toLowerCase().includes('catedral')) ||
    parishes[0]
  );
}

async function fetchParishesAndGates(): Promise<{
  parishes: ParishRow[];
  gatesByParish: Map<string, ParishGateRow>;
} | null> {
  if (!isGateDbConfigured()) return null;

  try {
    const admin = createAdminClient();
    const [{ data: parishes, error: pErr }, { data: gates, error: gErr }] =
      await Promise.all([
        admin
          .from('parishes')
          .select('id, name, diocese, slug, logo_url, primary_color, custom_domain')
          .order('created_at', { ascending: true }),
        admin.from('parish_staging_gates').select('*'),
      ]);

    if (pErr || !parishes) return null;
    if (gErr) {
      // Tabela pode ainda não existir em ambiente local antigo; falha graciosamente
      return { parishes: parishes as ParishRow[], gatesByParish: new Map() };
    }

    const gatesByParish = new Map<string, ParishGateRow>();
    for (const g of (gates || []) as ParishGateRow[]) {
      gatesByParish.set(g.parish_id, g);
    }

    return { parishes: parishes as ParishRow[], gatesByParish };
  } catch {
    return null;
  }
}

export async function resolveStagingGateByHost(
  rawHost: string | null | undefined,
  options?: { bypassCache?: boolean }
): Promise<ResolvedStagingGate | null> {
  const host = normalizeGateHost(rawHost);
  const now = Date.now();

  if (!options?.bypassCache) {
    const cached = hostCache.get(host);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }
  }

  const fetched = await fetchParishesAndGates();
  if (!fetched) return null;

  const parish = pickParishForHost(host, fetched.parishes, fetched.gatesByParish);
  if (!parish) return null;

  const resolved = buildResolvedGate(parish, fetched.gatesByParish.get(parish.id));
  hostCache.set(host, { expiresAt: now + CACHE_TTL_MS, data: resolved });
  return resolved;
}

export async function verifyStagingGatePasswordForHost(
  rawHost: string | null | undefined,
  submittedPassword: string
): Promise<{
  ok: boolean;
  configured: boolean;
  gate: ResolvedStagingGate | null;
}> {
  const host = normalizeGateHost(rawHost);
  const fetched = await fetchParishesAndGates();
  const fallbackSecret = process.env.STAGING_GATE_PASSWORD || '';

  if (!fetched) {
    if (!fallbackSecret) {
      return { ok: false, configured: false, gate: null };
    }
    return {
      ok: constantTimeEqual(submittedPassword, fallbackSecret),
      configured: true,
      gate: null,
    };
  }

  const parish = pickParishForHost(host, fetched.parishes, fetched.gatesByParish);
  if (!parish) {
    return { ok: false, configured: false, gate: null };
  }

  const gateRow = fetched.gatesByParish.get(parish.id);
  const resolved = buildResolvedGate(parish, gateRow);

  const decryptedDbPassword = decryptGatePassword(gateRow?.gate_password_encrypted);
  const expectedPassword = decryptedDbPassword || fallbackSecret;

  if (!expectedPassword) {
    return { ok: false, configured: false, gate: resolved };
  }

  return {
    ok: constantTimeEqual(submittedPassword, expectedPassword),
    configured: true,
    gate: resolved,
  };
}
