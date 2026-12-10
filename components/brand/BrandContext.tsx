'use client';

import React, { createContext, useContext, useState } from 'react';
import { BrandLogos } from '@/lib/brand';

const DEFAULT_LOGOS: BrandLogos = {
  main_url: '',
  negative_url: '',
  favicon_url: '',
  header_size: 'default',
};

const BrandContext = createContext<BrandLogos>(DEFAULT_LOGOS);

interface BrandProviderProps {
  logos?: BrandLogos | null;
  children: React.ReactNode;
}

export function BrandProvider({ logos, children }: BrandProviderProps) {
  return (
    <BrandContext.Provider value={logos || DEFAULT_LOGOS}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrandLogos(): BrandLogos {
  return useContext(BrandContext);
}

interface ParishEmblemProps {
  alt?: string;
  preferNegative?: boolean;
  explicitUrl?: string;
  variant?: 'header' | 'drawer' | 'footer' | 'medal';
  fallbackBoxStyle?: React.CSSProperties;
  fallbackBoxClassName?: string;
  fallbackTextClassName?: string;
}

/**
 * Renderiza o brasão/logo da paróquia cadastrado no Hub de Marca (/admin/marca).
 * Quando há logo configurado, exibe-o diretamente (sem caixinha fechada) com proporção livre.
 * Quando não há logo ou ocorre erro de carregamento, exibe o emblema clássico (✝) na moldura.
 */
export function ParishEmblem({
  alt = 'Brasão da Catedral',
  preferNegative = true,
  explicitUrl,
  variant = 'header',
  fallbackBoxStyle,
  fallbackBoxClassName = 'w-8 h-8 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-xl border flex items-center justify-center shadow-md shadow-black/40 group-hover:brightness-110 transition-all shrink-0',
  fallbackTextClassName = 'font-serif text-base sm:text-lg xl:text-xl font-bold leading-none select-none',
}: ParishEmblemProps) {
  const logos = useBrandLogos();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const preferredSrc =
    explicitUrl ||
    (preferNegative
      ? logos.negative_url || logos.main_url
      : logos.main_url || logos.negative_url);

  const showImage = Boolean(preferredSrc) && failedSrc !== preferredSrc;

  if (!showImage) {
    return (
      <div style={fallbackBoxStyle} className={fallbackBoxClassName}>
        <span className={fallbackTextClassName}>✝</span>
      </div>
    );
  }

  const isHighlight = logos.header_size === 'highlight';
  const sizeClasses =
    variant === 'medal'
      ? 'w-full h-full p-1.5'
      : variant === 'footer'
        ? isHighlight
          ? 'h-24 sm:h-28 w-auto max-w-[210px]'
          : 'h-16 sm:h-20 w-auto max-w-[170px]'
        : variant === 'drawer'
          ? isHighlight
            ? 'h-14 w-auto max-w-[145px]'
            : 'h-10 w-auto max-w-[115px]'
          : isHighlight
            ? 'h-[66px] sm:h-[72px] xl:h-[74px] w-auto max-w-[185px]'
            : 'h-10 sm:h-11 xl:h-12 w-auto max-w-[135px]';

  return (
    <img
      src={preferredSrc}
      alt={alt}
      onError={() => setFailedSrc(preferredSrc)}
      className={`${sizeClasses} object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] group-hover:brightness-110 transition-all select-none`}
    />
  );
}

/**
 * Botom/medalhão circular monumental reutilizado nos Heroes das subpáginas do portal.
 */
export function CathedralHeroMedal({ alt = 'Catedral do Sagrado Coração de Jesus' }: { alt?: string }) {
  return (
    <div className="inline-flex items-center justify-center w-[116px] h-[116px] sm:w-[136px] sm:h-[136px] rounded-full bg-gradient-to-br from-[#8B1E22] via-[#5E1417] to-[#2D1A16] border-2 border-[#FFA82A] text-[#FFCC36] shadow-2xl shadow-black/50 ring-4 ring-[#FFA82A]/15 overflow-hidden">
      <ParishEmblem
        alt={alt}
        variant="medal"
        fallbackBoxClassName="w-full h-full flex items-center justify-center"
        fallbackTextClassName="font-cinzel text-3xl font-bold"
      />
    </div>
  );
}
