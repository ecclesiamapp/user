/**
 * Sanitiza tokens de filtro usados em cláusulas `.or(...)` do PostgREST,
 * removendo caracteres reservados (vírgulas, parênteses, pontos e aspas)
 * para prevenir PostgREST Filter Injection.
 */
export function sanitizePostgrestFilterToken(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '').trim();
}
