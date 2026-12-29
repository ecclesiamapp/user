import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAuthenticatedAdmin } from "@/lib/security/serverAuth";
import { createClient as createServerSupabaseClient } from "@/utils/supabase/server";
import type { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const EMAILS_ALLOWED_ROLES: UserRole[] = ["superadmin", "paroco", "secretaria"];

function resolveTenantScope(auth: { role: UserRole; parishId: string | null }) {
  if (auth.role !== "superadmin" && !auth.parishId) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Paróquia vinculada não identificada para esta operação." },
        { status: 403 }
      ),
    };
  }
  return { ok: true as const, parishId: auth.parishId };
}

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerSupabaseClient(cookieStore);
}

/**
 * GET /api/admin/emails
 * Lista todas as caixas postais da paróquia ativa.
 */
export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: EMAILS_ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const scope = resolveTenantScope(auth);
  if (!scope.ok) return scope.response;

  try {
    const supabase = await getSupabase();
    
    let query = supabase
      .from("parish_mailboxes")
      .select("*")
      .order("created_at", { ascending: true });

    // Se não for superadmin, restringe obrigatoriamente à paróquia do usuário
    if (auth.role !== "superadmin" && scope.parishId) {
      query = query.eq("parish_id", scope.parishId);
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
  } catch (err: unknown) {
    console.error("[API_EMAILS_EXCEPTION]", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/emails
 * Cria uma nova caixa postal corporativa gerenciada.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: EMAILS_ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const scope = resolveTenantScope(auth);
  if (!scope.ok) return scope.response;

  try {
    const body = await req.json();
    const {
      username,
      displayName,
      storageAllocatedMb = 5120,
      provider = "zoho",
      domain = "catedraldecolatina.org.br",
      parishId: requestedParishId,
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
    const targetParishId =
      auth.role === "superadmin"
        ? scope.parishId || (typeof requestedParishId === "string" ? requestedParishId.trim() : "")
        : scope.parishId;

    if (!targetParishId) {
      return NextResponse.json(
        { error: "Paróquia de destino não identificada para criação da caixa postal." },
        { status: 400 }
      );
    }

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
  } catch (err: unknown) {
    console.error("[API_EMAILS_POST_EXCEPTION]", err);
    return NextResponse.json(
      { error: "Falha ao processar solicitação." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/emails
 * Atualiza status, nome ou redefinição de senha de uma caixa.
 */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: EMAILS_ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const scope = resolveTenantScope(auth);
  if (!scope.ok) return scope.response;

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

    let updateQuery = supabase
      .from("parish_mailboxes")
      .update(updates)
      .eq("id", id);

    if (auth.role !== "superadmin" && scope.parishId) {
      updateQuery = updateQuery.eq("parish_id", scope.parishId);
    }

    const { data: updated, error } = await updateQuery.select().maybeSingle();

    if (error) {
      console.error("[API_EMAILS_PATCH_ERROR]", error);
      return NextResponse.json(
        { error: "Falha ao atualizar dados da caixa postal." },
        { status: 500 }
      );
    }

    if (!updated) {
      return NextResponse.json(
        { error: "Caixa postal não encontrada ou sem permissão nesta paróquia." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mailbox: updated,
      message: "Caixa postal atualizada com sucesso!",
    });
  } catch (err: unknown) {
    console.error("[API_EMAILS_PATCH_EXCEPTION]", err);
    return NextResponse.json(
      { error: "Erro ao atualizar caixa postal." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/emails
 * Remove uma caixa postal da paróquia.
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: EMAILS_ALLOWED_ROLES,
  });
  if (!auth.ok) return auth.response;

  const scope = resolveTenantScope(auth);
  if (!scope.ok) return scope.response;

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
    let deleteQuery = supabase
      .from("parish_mailboxes")
      .delete()
      .eq("id", id);

    if (auth.role !== "superadmin" && scope.parishId) {
      deleteQuery = deleteQuery.eq("parish_id", scope.parishId);
    }

    const { error } = await deleteQuery;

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
  } catch (err: unknown) {
    console.error("[API_EMAILS_DELETE_EXCEPTION]", err);
    return NextResponse.json(
      { error: "Erro ao excluir caixa postal." },
      { status: 500 }
    );
  }
}
