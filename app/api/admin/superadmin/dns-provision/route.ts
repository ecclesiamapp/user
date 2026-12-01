import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAuthenticatedAdmin } from "@/lib/security/serverAuth";
import { createClient as createServerSupabaseClient } from "@/utils/supabase/server";
import { provisionCloudflareEmailDns } from "@/lib/dns/cloudflareEmailProvisioner";

export const dynamic = "force-dynamic";

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerSupabaseClient(cookieStore);
}

/**
 * POST /api/admin/superadmin/dns-provision
 * Executa o provisionamento de DNS e geração de caixas corporativas padrão para uma paróquia.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ["superadmin"],
  });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { domain, parishId, parishName = "Nova Paróquia" } = body;

    const cleanDomain = String(domain || "").trim().toLowerCase();
    if (!cleanDomain || !cleanDomain.includes(".")) {
      return NextResponse.json(
        { error: "Domínio inválido fornecido para provisionamento." },
        { status: 400 }
      );
    }

    // 1. Provisiona registros DNS Cloudflare
    const dnsResult = await provisionCloudflareEmailDns({
      domain: cleanDomain,
    });

    const supabase = await getSupabase();

    // 2. Cria as 2 caixas corporativas gratuitas do plano base (secretaria@ e padre@)
    const defaultMailboxes = [
      {
        parish_id: parishId || "c0000000-0000-0000-0000-000000000001",
        email_address: `secretaria@${cleanDomain}`,
        username: "secretaria",
        domain: cleanDomain,
        display_name: `Secretaria Paroquial (${parishName})`,
        storage_allocated_mb: 5120, // 5GB
        provider: "zoho",
        status: "active",
        webmail_url: `https://business.zoho.com`,
      },
      {
        parish_id: parishId || "c0000000-0000-0000-0000-000000000001",
        email_address: `padre@${cleanDomain}`,
        username: "padre",
        domain: cleanDomain,
        display_name: `Pároco (${parishName})`,
        storage_allocated_mb: 5120, // 5GB
        provider: "zoho",
        status: "active",
        webmail_url: `https://business.zoho.com`,
      },
    ];

    const createdBoxes = [];
    for (const box of defaultMailboxes) {
      const { data: existing } = await supabase
        .from("parish_mailboxes")
        .select("id")
        .eq("email_address", box.email_address)
        .maybeSingle();

      if (!existing) {
        const { data: created } = await supabase
          .from("parish_mailboxes")
          .insert(box)
          .select()
          .maybeSingle();
        if (created) createdBoxes.push(created);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Infraestrutura de e-mail e DNS para ${cleanDomain} configurada com sucesso!`,
      dns: dnsResult,
      createdMailboxes: createdBoxes,
    });
  } catch (err: any) {
    console.error("[API_DNS_PROVISION_ERROR]", err);
    return NextResponse.json(
      { error: err.message || "Erro no provisionador DNS Cloudflare." },
      { status: 500 }
    );
  }
}
