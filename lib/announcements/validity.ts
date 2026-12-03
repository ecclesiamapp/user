import { getBrasiliaDateParts, toSafeDate } from '@/lib/timezone';

export type NoticeValidityStatus = 'active' | 'scheduled' | 'expired' | 'inactive';
export type NoticeDurationPreset = '7d' | '15d' | '30d' | 'end_of_week' | 'custom' | 'none';

export interface ValidityWindowInput {
  is_active?: boolean;
  starts_at?: string | null;
  expires_at?: string | null;
}

export interface ValidityAssessment {
  status: NoticeValidityStatus;
  daysRemaining: number | null;
  label: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Retorna se um aviso/comunicado está vigente no instante informado.
 */
export function isAnnouncementCurrentlyValid(
  item: ValidityWindowInput,
  now: Date = new Date()
): boolean {
  if (item.is_active === false) return false;
  const nowMs = now.getTime();

  if (item.starts_at) {
    const startMs = toSafeDate(item.starts_at).getTime();
    if (!Number.isNaN(startMs) && startMs > nowMs) return false;
  }

  if (item.expires_at) {
    const endMs = toSafeDate(item.expires_at).getTime();
    if (!Number.isNaN(endMs) && endMs < nowMs) return false;
  }

  return true;
}

/**
 * Avalia o estado de vigência do aviso para exibição no painel administrativo.
 */
export function getAnnouncementValidityStatus(
  item: ValidityWindowInput,
  now: Date = new Date()
): ValidityAssessment {
  if (item.is_active === false) {
    return { status: 'inactive', daysRemaining: null, label: 'Inativo' };
  }

  const nowMs = now.getTime();

  if (item.starts_at) {
    const startMs = toSafeDate(item.starts_at).getTime();
    if (!Number.isNaN(startMs) && startMs > nowMs) {
      return { status: 'scheduled', daysRemaining: null, label: 'Agendado' };
    }
  }

  if (item.expires_at) {
    const endMs = toSafeDate(item.expires_at).getTime();
    if (!Number.isNaN(endMs)) {
      if (endMs < nowMs) {
        return { status: 'expired', daysRemaining: 0, label: 'Expirado' };
      }
      const diffDays = Math.ceil((endMs - nowMs) / (1000 * 60 * 60 * 24));
      const label =
        diffDays <= 1
          ? 'Vence hoje'
          : `Vigente (${diffDays}d restantes)`;
      return { status: 'active', daysRemaining: diffDays, label };
    }
  }

  return { status: 'active', daysRemaining: null, label: 'Vigente (contínuo)' };
}

/**
 * Calcula a data/hora de expiração (23:59:59-03:00 em Brasília) a partir de um atalho da secretaria.
 */
export function computeExpirationFromPreset(
  preset: Exclude<NoticeDurationPreset, 'custom'>,
  now: Date = new Date()
): string | null {
  if (preset === 'none') return null;

  const parts = getBrasiliaDateParts(now);
  let daysToAdd = 7;

  if (preset === '15d') {
    daysToAdd = 15;
  } else if (preset === '30d') {
    daysToAdd = 30;
  } else if (preset === 'end_of_week') {
    // Próximo domingo (se já for domingo, mantém hoje às 23:59:59)
    daysToAdd = parts.weekday === 0 ? 0 : 7 - parts.weekday;
  }

  const anchor = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + daysToAdd, 12, 0, 0));
  const y = anchor.getUTCFullYear();
  const m = pad2(anchor.getUTCMonth() + 1);
  const d = pad2(anchor.getUTCDate());

  return `${y}-${m}-${d}T23:59:59-03:00`;
}

/**
 * Formata uma data ISO no padrão brasileiro dd/MM/yyyy respeitando o fuso de Brasília.
 */
export function formatBrasiliaDateBr(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = toSafeDate(iso);
  if (Number.isNaN(date.getTime())) return '';
  const { day, month, year } = getBrasiliaDateParts(date);
  return `${pad2(day)}/${pad2(month)}/${year}`;
}
