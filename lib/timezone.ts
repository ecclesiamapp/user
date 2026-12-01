/**
 * ⏰ Utilitário Canônico de Fuso Horário de Brasília (America/Sao_Paulo)
 * Ecclesiam App — Blindagem P1 contra desvio UTC (GMT+0) na Vercel
 *
 * A Vercel executa Serverless Functions e SSR exclusivamente em UTC.
 * Sem timezone explícito, datas viram às 21h00 no horário de Brasília (Colatina/ES),
 * adiantando a liturgia diária, protocolos de secretaria e rótulos de publicações.
 */

export const BRASILIA_TIMEZONE = 'America/Sao_Paulo' as const;

export interface BrasiliaDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  /** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
  weekday: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Normaliza entradas de data (Date, timestamp ou string ISO).
 * Strings apenas de data ('YYYY-MM-DD') são ancoradas ao meio-dia de Brasília (-03:00)
 * para evitar deslocamento de dia em servidores UTC.
 */
export function toSafeDate(input: Date | string | number = new Date()): Date {
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);

  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T12:00:00-03:00`);
  }
  return new Date(trimmed);
}

/**
 * Extrai componentes de data e hora exatamente no fuso de Brasília,
 * independentemente do TZ do sistema operacional (UTC na Vercel).
 */
export function getBrasiliaDateParts(
  input: Date | string | number = new Date()
): BrasiliaDateParts {
  const date = toSafeDate(input);

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: BRASILIA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const rawHour = Number(get('hour'));

  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(get('minute')),
    second: Number(get('second')),
    weekday: WEEKDAY_MAP[get('weekday')] ?? 0,
  };
}

/**
 * Retorna a data no formato ISO 'YYYY-MM-DD' no fuso de Brasília.
 */
export function getBrasiliaDateISO(
  input: Date | string | number = new Date()
): string {
  const { year, month, day } = getBrasiliaDateParts(input);
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Retorna o ano civil atual no fuso de Brasília (evita virada de ano às 21h de 31/12).
 */
export function getBrasiliaYear(
  input: Date | string | number = new Date()
): number {
  return getBrasiliaDateParts(input).year;
}

/**
 * Formata uma data em pt-BR travada no fuso America/Sao_Paulo.
 */
export function formatBrasiliaDate(
  input: Date | string | number = new Date(),
  options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }
): string {
  const date = toSafeDate(input);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: BRASILIA_TIMEZONE,
    ...options,
  }).format(date);
}

/**
 * Formata uma data por extenso em pt-BR (ex: "30 de novembro de 2026") no fuso de Brasília.
 */
export function formatBrasiliaLongDate(
  input: Date | string | number = new Date()
): string {
  return formatBrasiliaDate(input, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Calcula rótulo relativo de calendário civil de Brasília ("Hoje", "Ontem" ou "dd/MM").
 */
export function formatBrasiliaRelativeDay(
  input: Date | string | number,
  referenceDate: Date = new Date()
): string {
  const targetDate = toSafeDate(input);
  if (Number.isNaN(targetDate.getTime())) return 'Recente';

  const targetISO = getBrasiliaDateISO(targetDate);
  const todayISO = getBrasiliaDateISO(referenceDate);

  if (targetISO === todayISO) return 'Hoje';

  const yesterdayRef = new Date(referenceDate.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayISO = getBrasiliaDateISO(yesterdayRef);
  if (targetISO === yesterdayISO) return 'Ontem';

  return formatBrasiliaDate(targetDate, {
    day: '2-digit',
    month: '2-digit',
  });
}
