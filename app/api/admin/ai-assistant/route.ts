import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireAuthenticatedAdmin } from "@/lib/security/serverAuth";
import {
  checkServerRateLimit,
  extractClientIp,
  recordServerRateLimitFailure,
} from "@/lib/security/rateLimit";
import { generateEmbedding } from "@/lib/ai/embeddings";
import {
  generateParishAssistantResponse,
  ChatMessage,
  MatchedKnowledgeChunk,
} from "@/lib/ai/gemini";
import { enforceAiBudgetGuard } from "@/lib/ai/aiQuotaGuard";

export const dynamic = "force-dynamic";

const AI_CHAT_RATE_CFG = {
  maxAttempts: 20,
  windowMs: 60 * 1000,
  lockoutMs: 2 * 60 * 1000,
};

/**
 * GET /api/admin/ai-assistant
 * Retorna as informações do motor de IA ativo e modelos configurados.
 */
export async function GET() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return auth.response;

  const hasKey = Boolean(
    process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY
  );

  return NextResponse.json({
    status: "online",
    service: "Ecclesiam Parochial AI Assistant",
    engine: "Google Gemini 2.5 Flash",
    embedding_model: "Google text-embedding-004",
    api_key_configured: hasKey,
    canonical_protection: true,
  });
}

/**
 * POST /api/admin/ai-assistant
 * Recebe a pergunta da secretária, recupera o contexto semântico via pgvector
 * e devolve a resposta gerada pelo Google Gemini com citação de fontes.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      message,
      history = [],
      parish_id,
      match_count = 5,
      similarity_threshold = 0.45,
    } = body as {
      message?: string;
      history?: ChatMessage[];
      parish_id?: string;
      match_count?: number;
      similarity_threshold?: number;
    };

    const auth = await requireAuthenticatedAdmin({
      requestedParishId: parish_id ?? null,
    });
    if (!auth.ok) return auth.response;

    // [HARDENED] SEC-009: Rate limit por usuário/IP em consultas ao Gemini
    const clientIp = extractClientIp(request.headers);
    const rateKey = `ai-chat:${auth.user.id}:${clientIp}`;
    const rateStatus = checkServerRateLimit(rateKey, AI_CHAT_RATE_CFG);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        { error: "Limite de consultas à IA excedido. Aguarde alguns instantes." },
        { status: 429 }
      );
    }
    recordServerRateLimitFailure(rateKey, AI_CHAT_RATE_CFG);

    const budgetBlocked = enforceAiBudgetGuard(auth.parishId || auth.user.id);
    if (budgetBlocked) return budgetBlocked;

    const supabase = createAdminClient();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "A mensagem do usuário é obrigatória." },
        { status: 400 }
      );
    }

    if (message.trim().length > 2000) {
      return NextResponse.json(
        { error: "A mensagem excede o limite de 2.000 caracteres." },
        { status: 400 }
      );
    }

    const safeMatchCount = Math.min(10, Math.max(1, Number(match_count) || 5));
    const safeThreshold = Math.min(
      0.95,
      Math.max(0.2, Number(similarity_threshold) || 0.45)
    );

    // 1. Identificar a Paróquia respeitando isolamento multi-tenant
    const effectiveParishId = auth.parishId;
    let parishQuery = supabase.from("parishes").select("id, name, slug");
    if (effectiveParishId) {
      parishQuery = parishQuery.eq("id", effectiveParishId);
    } else if (auth.role === "superadmin") {
      parishQuery = parishQuery.limit(1);
    } else {
      return NextResponse.json(
        { error: "Paróquia vinculada não identificada." },
        { status: 403 }
      );
    }

    const { data: parishes, error: parishError } = await parishQuery;
    if (parishError || !parishes || parishes.length === 0) {
      return NextResponse.json(
        { error: "Paróquia não identificada." },
        { status: 404 }
      );
    }

    const parish = parishes[0];

    // 2. Gerar Vetor de Busca Semântica (768d)
    const queryEmbedding = await generateEmbedding(message.trim());

    // 3. Executar Busca por Similaridade na RPC Supabase pgvector
    const { data: matchedChunks, error: rpcError } = await supabase.rpc(
      "match_parish_knowledge",
      {
        query_embedding: queryEmbedding,
        filter_parish_id: parish.id,
        match_count: safeMatchCount,
        similarity_threshold: safeThreshold,
      }
    );

    if (rpcError) {
      console.error("[RPC match_parish_knowledge Error]:", rpcError);
    }

    const safeHistory: ChatMessage[] = Array.isArray(history)
      ? history
          .slice(-6)
          .filter(
            (item): item is ChatMessage =>
              Boolean(item) &&
              (item.role === "user" || item.role === "model") &&
              typeof item.content === "string" &&
              item.content.trim().length > 0
          )
          .map((item) => ({
            role: item.role,
            content: item.content.trim().slice(0, 2000),
          }))
      : [];

    // 4. Gerar Resposta Assistida via Gemini 2.5 Flash
    const assistantResult = await generateParishAssistantResponse({
      message: message.trim(),
      history: safeHistory,
      contextChunks: (matchedChunks as MatchedKnowledgeChunk[]) || [],
      parishName: parish.name,
    });

    return NextResponse.json({
      success: true,
      answer: assistantResult.answer,
      sources: assistantResult.sources,
      suggested_draft: assistantResult.suggested_draft || null,
      rag_degraded: Boolean(rpcError),
      parish: {
        id: parish.id,
        name: parish.name,
      },
      matches_found: matchedChunks ? matchedChunks.length : 0,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Erro desconhecido";
    console.error("[AI Assistant Route Error]:", errorMsg);
    return NextResponse.json(
      { error: "Falha interna ao processar consulta da IA." },
      { status: 500 }
    );
  }
}
