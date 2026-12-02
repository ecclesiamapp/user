/**
 * Utilitário compartilhado de cálculo de idade e verificação de menoridade
 * para conformidade com o ECA Digital (Lei nº 15.211/2025) e LGPD (Art. 14).
 */

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Calcula a idade exata em anos completos a partir de uma string `YYYY-MM-DD`.
 * Retorna `null` se a data for vazia, malformada ou futura.
 */
export function calculateAgeFromBirthDate(
  birthDateStr: string | null | undefined,
  referenceDate: Date = new Date()
): number | null {
  if (!birthDateStr || typeof birthDateStr !== 'string') return null;

  const trimmed = birthDateStr.trim();
  const match = ISO_DATE_PATTERN.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) {
    return null;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  let age = refYear - year;
  if (refMonth < month || (refMonth === month && refDay < day)) {
    age -= 1;
  }

  if (age < 0) return null;
  return age;
}

/**
 * Retorna `true` quando a data de nascimento válida indica idade inferior à maioridade informada (padrão 18 anos).
 */
export function isMinorBirthDate(
  birthDateStr: string | null | undefined,
  majorityAge: number = 18,
  referenceDate: Date = new Date()
): boolean {
  const age = calculateAgeFromBirthDate(birthDateStr, referenceDate);
  if (age === null) return false;
  return age < majorityAge;
}
