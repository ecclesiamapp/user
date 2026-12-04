'use client';

import React, { useEffect, useState } from 'react';
import {
  CATHEDRAL_FALLBACK_MEDIA,
  isFallbackMediaUrl,
  MediaFallbackVariant,
  resolveMediaUrl,
} from '@/lib/media/fallback';

export interface ParishImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  alt: string;
  variant?: MediaFallbackVariant;
  /**
   * Classe aplicada apenas quando a imagem exibida é o fallback.
   * Por padrão, retratos sem foto recebem `opacity-45 brightness-115`
   * para diferenciar retratos oficiais de registros sem foto.
   */
  fallbackClassName?: string;
}

export function ParishImage({
  src,
  alt,
  variant = 'landscape',
  className = '',
  fallbackClassName,
  onError,
  loading = 'lazy',
  ...rest
}: ParishImageProps) {
  const fallbackSrc = CATHEDRAL_FALLBACK_MEDIA[variant];
  const initialSrc = resolveMediaUrl(src, variant);
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);

  useEffect(() => {
    setCurrentSrc(resolveMediaUrl(src, variant));
  }, [src, variant]);

  const usingFallback = isFallbackMediaUrl(currentSrc, variant);
  const resolvedFallbackClass =
    fallbackClassName !== undefined
      ? fallbackClassName
      : variant === 'portrait'
        ? 'opacity-45 brightness-115'
        : '';

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
    onError?.(e);
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      onError={handleError}
      className={`${className} ${usingFallback ? resolvedFallbackClass : ''}`.trim()}
      {...rest}
    />
  );
}
