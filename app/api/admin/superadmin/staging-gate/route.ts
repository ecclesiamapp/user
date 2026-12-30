import { NextRequest, NextResponse } from 'next/server';
import {
  recordServerAuditEvent,
  requireAuthenticatedAdmin,
} from '@/lib/security/serverAuth';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import {
  decryptGatePassword,
  encryptGatePassword,
} from '@/lib/security/gateCrypto';
import { invalidateStagingGateCache } from '@/lib/security/stagingGateService';

export const dynamic = 'force-dynamic';

function parseHosts(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(
        raw
          .map((item) => String(item).trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0])
          .filter(Boolean)
      )
    );
  }
  if (typeof raw === 'string') {
    return Array.from(
      new Set(
        raw
          .split(/[\n,;]+/)
          .map((item) => item.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0])
          .filter(Boolean)
      )
    );
  }
  return [];
}

export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    allowedRoles: ['superadmin'],
    request: req,
  });
  if (!auth.ok) return auth.response;

  if (!hasServiceRoleKey()) {
    return NextResponse.json(
      { error: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.' },
      { status: 503 }
    );
  }

  const parishId = req.nextUrl.searchParams.get('parishId')?.trim();
  const admin = createAdminClient();

  if (parishId) {
    const [{ data: parish, error: pErr }, { data: gate }] = await Promise.all([
      admin
        .from('parishes')
        .select('id, name, diocese, logo_url, primary_color, custom_domain')
        .eq('id', parishId)
        .maybeSingle(),
      admin
        .from('parish_staging_gates')
        .select('*')
        .eq('parish_id', parishId)
        .maybeSingle(),
    ]);

    if (pErr || !parish) {
      return NextResponse.json(
        { error: 'Paróquia não encontrada.' },
        { status: 404 }
      );
    }

    const decryptedPassword = decryptGatePassword(gate?.gate_password_encrypted);

    return NextResponse.json({
      ok: true,
      gate: {
        parishId: parish.id,
        parishName: parish.name,
        diocese: parish.diocese,
        parishLogoUrl: parish.logo_url || null,
        primaryColor: parish.primary_color || '#6a1216',
        customDomain: parish.custom_domain || null,
        gateEnabled: gate ? Boolean(gate.gate_enabled) : false,
        gateVersion: gate?.gate_version ?? 1,
        stagingHosts: Array.isArray(gate?.staging_hosts) ? gate.staging_hosts : [],
        password: decryptedPassword || '',
        hasPassword: Boolean(decryptedPassword),
        badgeText: gate?.gate_badge_text || 'Ambiente de Homologação',
        title: gate?.gate_title || parish.name,
        subtitle:
          gate?.gate_subtitle ||
          'Portal em fase final de implantação. Acesso restrito à equipe pastoral e comunicação.',
        buttonText: gate?.gate_button_text || 'Acessar Portal Piloto',
        footerText:
          gate?.gate_footer_text ||
          `${parish.diocese || 'Diocese'} • Acesso protegido`,
        logoUrl: gate?.gate_logo_url || '',
        updatedAt: gate?.updated_at || null,
      },
    });
  }

  const { data: gates, error } = await admin
    .from('parish_staging_gates')
    .select('parish_id, gate_enabled, gate_version, staging_hosts, gate_password_encrypted, updated_at');

  if (error) {
    return NextResponse.json(
      { error: 'Erro ao listar status dos gates de homologação.' },
      { status: 500 }
    );
  }

  const summaries = (gates || []).map((g: {
    parish_id: string;
    gate_enabled: boolean;
    gate_version: number | null;
    staging_hosts: string[] | null;
    gate_password_encrypted: string | null;
    updated_at: string | null;
  }) => ({
    parishId: g.parish_id,
    gateEnabled: Boolean(g.gate_enabled),
    gateVersion: g.gate_version ?? 1,
    stagingHosts: Array.isArray(g.staging_hosts) ? g.staging_hosts : [],
    hasCustomPassword: Boolean(g.gate_password_encrypted),
    updatedAt: g.updated_at,
  }));

  return NextResponse.json({ ok: true, gates: summaries });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    allowedRoles: ['superadmin'],
    request: req,
  });
  if (!auth.ok) return auth.response;

  if (!hasServiceRoleKey()) {
    return NextResponse.json(
      { error: 'SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parishId = typeof body?.parishId === 'string' ? body.parishId.trim() : '';

    if (!parishId) {
      return NextResponse.json(
        { error: 'parishId é obrigatório.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const [{ data: parish }, { data: existingGate }] = await Promise.all([
      admin.from('parishes').select('id, name, diocese').eq('id', parishId).maybeSingle(),
      admin
        .from('parish_staging_gates')
        .select('*')
        .eq('parish_id', parishId)
        .maybeSingle(),
    ]);

    if (!parish) {
      return NextResponse.json(
        { error: 'Paróquia não encontrada.' },
        { status: 404 }
      );
    }

    const nextEnabled = Boolean(body?.gateEnabled);
    const stagingHosts = parseHosts(body?.stagingHosts);
    const badgeText =
      typeof body?.badgeText === 'string' && body.badgeText.trim()
        ? body.badgeText.trim().slice(0, 80)
        : 'Ambiente de Homologação';
    const title =
      typeof body?.title === 'string' && body.title.trim()
        ? body.title.trim().slice(0, 140)
        : parish.name;
    const subtitle =
      typeof body?.subtitle === 'string' && body.subtitle.trim()
        ? body.subtitle.trim().slice(0, 400)
        : 'Portal em fase final de implantação. Acesso restrito à equipe pastoral e comunicação.';
    const buttonText =
      typeof body?.buttonText === 'string' && body.buttonText.trim()
        ? body.buttonText.trim().slice(0, 60)
        : 'Acessar Portal Piloto';
    const footerText =
      typeof body?.footerText === 'string' && body.footerText.trim()
        ? body.footerText.trim().slice(0, 140)
        : `${parish.diocese || 'Diocese'} • Acesso protegido`;
    const logoUrl =
      typeof body?.logoUrl === 'string' && body.logoUrl.trim()
        ? body.logoUrl.trim()
        : null;

    const existingDecrypted = decryptGatePassword(
      existingGate?.gate_password_encrypted
    );
    const incomingPassword =
      typeof body?.password === 'string' ? body.password.trim() : '';

    let nextEncrypted = existingGate?.gate_password_encrypted || null;
    let passwordChanged = false;

    if (body?.clearPassword === true) {
      nextEncrypted = null;
      passwordChanged = Boolean(existingGate?.gate_password_encrypted);
    } else if (incomingPassword && incomingPassword !== existingDecrypted) {
      nextEncrypted = encryptGatePassword(incomingPassword);
      passwordChanged = true;
    }

    const currentVersion = existingGate?.gate_version ?? 1;
    const enabledChanged = existingGate
      ? Boolean(existingGate.gate_enabled) !== nextEnabled
      : false;
    const nextVersion =
      passwordChanged || enabledChanged ? currentVersion + 1 : currentVersion;

    const { error: upsertErr } = await admin
      .from('parish_staging_gates')
      .upsert(
        {
          parish_id: parishId,
          gate_enabled: nextEnabled,
          staging_hosts: stagingHosts,
          gate_password_encrypted: nextEncrypted,
          gate_version: nextVersion,
          gate_badge_text: badgeText,
          gate_title: title,
          gate_subtitle: subtitle,
          gate_button_text: buttonText,
          gate_footer_text: footerText,
          gate_logo_url: logoUrl,
          updated_by: auth.user.id,
        },
        { onConflict: 'parish_id' }
      );

    if (upsertErr) {
      console.error('[superadmin/staging-gate] Erro ao salvar:', upsertErr);
      return NextResponse.json(
        { error: 'Erro ao salvar configuração do gate de homologação.' },
        { status: 500 }
      );
    }

    invalidateStagingGateCache();

    await recordServerAuditEvent({
      email: auth.profile.email || auth.user.email || 'superadmin',
      eventType: 'tenant_switch',
      parishId,
      userProfileId: auth.profile.id,
      role: auth.role,
      metadata: {
        action: 'staging_gate_updated',
        gateEnabled: nextEnabled,
        passwordChanged,
        gateVersion: nextVersion,
      },
    });

    const finalDecrypted = decryptGatePassword(nextEncrypted) || '';

    return NextResponse.json({
      ok: true,
      gate: {
        parishId,
        gateEnabled: nextEnabled,
        gateVersion: nextVersion,
        stagingHosts,
        password: finalDecrypted,
        hasPassword: Boolean(finalDecrypted),
        badgeText,
        title,
        subtitle,
        buttonText,
        footerText,
        logoUrl: logoUrl || '',
      },
    });
  } catch (err) {
    console.error('[superadmin/staging-gate] Erro inesperado:', err);
    return NextResponse.json(
      { error: 'Erro interno ao atualizar o gate de homologação.' },
      { status: 500 }
    );
  }
}
