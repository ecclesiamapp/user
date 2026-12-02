import { NextResponse } from 'next/server';
import { checkServerRateLimit, recordServerRateLimitFailure } from '@/lib/security/rateLimit';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAILY_LIMIT = 60;

/**
 * Verifica se os recursos de IA estão habilitados via variável de ambiente.
 * Definir `AI_ASSISTANT_ENABLED=false` desliga todas as chamadas ao Gemini/Embeddings sem deploy de código.
 */
export function isAiFeatureEnabled(): boolean {
  const raw = process.env.AI_ASSISTANT_ENABLED;
  if (!raw) return true;
  return raw.trim().toLowerCase() !== 'false';
}

/**
 * Retorna o limite diário de requisições de IA configurado (padrão: 60/dia por paróquia/usuário),
 * mantendo o consumo dentro da camada gratuita do Google AI Studio.
 */
export function resolveDailyAiQuotaLimit(): number {
  const parsed = Number(process.env.AI_DAILY_QUOTA_LIMIT);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return DEFAULT_DAILY_LIMIT;
}

/**
 * Consome 1 unidade da cota diária de IA para a chave informada (`parishId` ou `userId`).
 */
export function checkAndConsumeDailyAiQuota(
  scopeKey: string,
  customLimit?: number
): { allowed: boolean; limit: number } {
  const limit = customLimit && customLimit > 0 ? Math.floor(customLimit) : resolveDailyAiQuotaLimit();
  const cfg = {
    maxAttempts: limit,
    windowMs: ONE_DAY_MS,
    lockoutMs: ONE_DAY_MS,
  };
  const key = `ai-daily-quota:${scopeKey || 'global'}`;
  const status = checkServerRateLimit(key, cfg);
  if (!status.allowed) {
    return { allowed: false, limit };
  }
  recordServerRateLimitFailure(key, cfg);
  return { allowed: true, limit };
}

/**
 * Guardião unificado para rotas de IA (Free-Tier Protection):
 * - Bloqueia com HTTP 503 se `AI_ASSISTANT_ENABLED=false`.
 * - Bloqueia com HTTP 429 se a cota diária por paróquia/usuário for atingida.
 */
export function enforceAiBudgetGuard(scopeKey: string): NextResponse | null {
  if (!isAiFeatureEnabled()) {
    return NextResponse.json(
      {
        error:
          'Os recursos de Inteligência Artificial estão temporariamente desativados pelo administrador.',
      },
      { status: 503 }
    );
  }

  const quota = checkAndConsumeDailyAiQuota(scopeKey);
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: `Limite diário gratuito de ${quota.limit} operações de IA atingido para esta paróquia. Tente novamente amanhã.`,
      },
      { status: 429 }
    );
  }

  return null;
}
