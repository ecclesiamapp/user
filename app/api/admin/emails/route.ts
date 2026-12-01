import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAuthenticatedAdmin } from "@/lib/security/serverAuth";
import { createClient as createServerSupabaseClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerSupabaseClient(cookieStore);
}

/**
 * GET /api/admin/emails
 * Lista todas as caixas postais da paróquia ativa.
 */
export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({ request: req });
  if (!auth.ok) return auth.response;

  try {
    const supabase = await getSupabase();
    
    let query = supabase
      .from("parish_mailboxes")
      .select("*")
      .order("created_at", { ascending: true });

    // Se não for superadmin, restringe à paróquia do usuário
    if (auth.role !== "superadmin" && auth.parishId) {
      query = query.eq("parish_id", auth.parishId);
    }

    const { data: mailboxes, error } = await query;

    if (error) {
      console.error("[API_EMAILS_GET_ERROR]", error);
      return NextResponse.json(
        { error: "Falha ao carregar caixas postais da paróquia." },
        { status: 500 }
      );
    }

    // Calcula resumo de armazenamento
    const totalAllocatedMb = mailboxes?.reduce((acc, m) => acc + (m.storage_allocated_mb || 0), 0) || 0;
    const totalUsedMb = mailboxes?.reduce((acc, m) => acc + (m.storage_used_mb || 0), 0) || 0;

    return NextResponse.json({
      mailboxes: mailboxes || [],
      summary: {
        totalAccounts: mailboxes?.length || 0,
        activeAccounts: mailboxes?.filter((m) => m.status === "active").length || 0,
        totalAllocatedMb,
        totalUsedMb,
        domain: "catedraldecolatina.org.br",
        transationalSubdomain: "notificacoes.catedraldecolatina.org.br",
      },
    });
  } catch (err: any) {
    console.error("[API_EMAILS_EXCEPTION]", err);
    return NextResponse.json(
      { error: err.message || "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/emails
 * Cria uma nova caixa postal corporativa gerenciada.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({ request: req });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const {
      username,
      displayName,
      storageAllocatedMb = 5120,
      provider = "zoho",
      domain = "catedraldecolatina.org.br",
    } = body;

    // Validação de formato do username
    const cleanUsername = String(username || "")
      .trim()
      .toLowerCase();
    
    if (!cleanUsername || !/^[a-z0-9._-]+$/.test(cleanUsername)) {
      return NextResponse.json(
        { error: "Nome de usuário inválido. Use apenas letras minúsculas, números, ponto ou traço." },
        { status: 400 }
      );
    }

    const cleanDisplayName = String(displayName || cleanUsername).trim();
    const emailAddress = `${cleanUsername}@${domain}`;
    const targetParishId = auth.parishId || "c0000000-0000-0000-0000-000000000001";

    const supabase = await getSupabase();

    // Verifica se o e-mail já existe
    const { data: existing } = await supabase
      .from("parish_mailboxes")
      .select("id")
      .eq("email_address", emailAddress)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: `O endereço ${emailAddress} já está cadastrado nesta paróquia.` },
        { status: 409 }
      );
    }

    // URL do Webmail conforme o provedor
    const webmailUrl =
      provider === "locaweb_legacy"
        ? "http://webmail.ita.locamail.com.br"
        : provider === "titan"
        ? `https://mail.${domain}`
        : "https://mail.zoho.com";

    const { data: newMailbox, error: insertError } = await supabase
      .from("parish_mailboxes")
      .insert({
        parish_id: targetParishId,
        email_address: emailAddress,
        username: cleanUsername,
        domain,
        display_name: cleanDisplayName,
        storage_allocated_mb: Number(storageAllocatedMb) || 5120,
        storage_used_mb: 0,
        status: "active",
        provider,
        webmail_url: webmailUrl,
      })
      .select()
      .single();

    if (insertError) {
      console.error("[API_EMAILS_INSERT_ERROR]", insertError);
      return NextResponse.json(
        { error: "Erro ao criar conta no banco de dados da paróquia." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      mailbox: newMailbox,
      message: `Caixa postal ${emailAddress} criada com sucesso!`,
    });
  } catch (err: any) {
    console.error("[API_EMAILS_POST_EXCEPTION]", err);
    return NextResponse.json(
      { error: err.message || "Falha ao processar solicitação." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/emails
 * Atualiza status, nome ou redefinição de senha de uma caixa.
 */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({ request: req });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { id, displayName, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: "ID da caixa postal é obrigatório." },
        { status: 400 }
      );
    }

    const supabase = await getSupabase();

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (displayName) updates.display_name = String(displayName).trim();
    if (status && ["active", "suspended", "pending_provisioning"].includes(status)) {
      updates.status = status;
    }

    const { data: updated, error } = await supabase
      .from("parish_mailboxes")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[API_EMAILS_PATCH_ERROR]", error);
      return NextResponse.json(
        { error: "Falha ao atualizar dados da caixa postal." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      mailbox: updated,
      message: "Caixa postal atualizada com sucesso!",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao atualizar." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/emails
 * Remove uma caixa postal da paróquia.
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({ request: req });
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID da caixa postal não fornecido." },
        { status: 400 }
      );
    }

    const supabase = await getSupabase();
    const { error } = await supabase
      .from("parish_mailboxes")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: "Falha ao excluir caixa postal." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Caixa postal removida com sucesso.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erro ao excluir." },
      { status: 500 }
    );
  }
}
