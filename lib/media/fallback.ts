export type MediaFallbackVariant = 'portrait' | 'landscape';

export const CATHEDRAL_FALLBACK_MEDIA: Record<MediaFallbackVariant, string> = {
  portrait: '/images/historia/fachada-frontal-limpa.webp',
  landscape: '/images/home/catedral-panoramica-elevada.webp',
};

/**
 * Resolve a URL de mídia retornando a foto padrão da Catedral quando a URL
 * estiver vazia, nula ou inválida.
 */
export function resolveMediaUrl(
  url?: string | null,
  variant: MediaFallbackVariant = 'landscape'
): string {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed || trimmed === '#') {
    return CATHEDRAL_FALLBACK_MEDIA[variant];
  }
  return trimmed;
}

/**
 * Indica se a URL fornecida corresponde a uma das imagens de fallback da Catedral.
 */
export function isFallbackMediaUrl(
  url?: string | null,
  variant?: MediaFallbackVariant
): boolean {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed) return true;
  if (variant) {
    return trimmed === CATHEDRAL_FALLBACK_MEDIA[variant];
  }
  return (
    trimmed === CATHEDRAL_FALLBACK_MEDIA.portrait ||
    trimmed === CATHEDRAL_FALLBACK_MEDIA.landscape
  );
}
