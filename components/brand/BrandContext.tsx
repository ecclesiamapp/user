'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { BrandLogos, ParishSocialLinks } from '@/lib/brand';
import { getLiturgicalColorTheme, LiturgicalColorTheme } from '@/lib/liturgy';

const DEFAULT_LOGOS: BrandLogos = {
  main_url: '',
  negative_url: '',
  favicon_url: '',
  header_size: 'default',
};

export interface LiturgicalContextValue {
  colorName: string;
  season: string;
  celebrationName: string;
  theme: LiturgicalColorTheme;
  isSimulating?: boolean;
  clearSimulation?: () => void;
}

const DEFAULT_LITURGY: LiturgicalContextValue = {
  colorName: 'Verde',
  season: 'Tempo Comum',
  celebrationName: '',
  theme: getLiturgicalColorTheme('Verde'),
};

const DEFAULT_SOCIAL_LINKS: ParishSocialLinks = {
  instagram: '',
  youtube: 'https://www.youtube.com/@catedraldecolatina',
  facebook: '',
  tiktok: '',
  whatsapp: '',
};

const BrandContext = createContext<BrandLogos>(DEFAULT_LOGOS);
const LiturgicalContext = createContext<LiturgicalContextValue>(DEFAULT_LITURGY);
const SocialLinksContext = createContext<ParishSocialLinks>(DEFAULT_SOCIAL_LINKS);

interface BrandProviderProps {
  logos?: BrandLogos | null;
  liturgy?: { colorName: string; season: string; celebrationName?: string } | null;
  socialLinks?: ParishSocialLinks | null;
  children: React.ReactNode;
}

export const LITURGY_SIM_STORAGE_KEY = 'ecclesiam_liturgy_simulation';
export const LITURGY_SIM_EVENT = 'ecclesiam-liturgy-sim-changed';

export function BrandProvider({ logos, liturgy, socialLinks, children }: BrandProviderProps) {
  const pathname = usePathname();
  const baseColorName = liturgy?.colorName || 'Verde';
  const baseSeason = liturgy?.season || 'Tempo Comum';
  const baseCelebrationName = liturgy?.celebrationName || '';
  const [simOverride, setSimOverride] = useState<{ colorName: string; season: string } | null>(null);

  useEffect(() => {
    const syncSimulation = () => {
      try {
        const raw = localStorage.getItem(LITURGY_SIM_STORAGE_KEY);
        if (!raw) {
          setSimOverride(null);
          return;
        }
        const parsed = JSON.parse(raw) as {
          colorName?: string;
          season?: string;
          expiresAt?: number;
        };
        if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem(LITURGY_SIM_STORAGE_KEY);
          setSimOverride(null);
          return;
        }
        if (parsed?.colorName) {
          setSimOverride({
            colorName: parsed.colorName,
            season: parsed.season || 'Simulação Litúrgica',
          });
        } else {
          setSimOverride(null);
        }
      } catch {
        setSimOverride(null);
      }
    };

    syncSimulation();
    window.addEventListener(LITURGY_SIM_EVENT, syncSimulation);
    window.addEventListener('storage', syncSimulation);
    return () => {
      window.removeEventListener(LITURGY_SIM_EVENT, syncSimulation);
      window.removeEventListener('storage', syncSimulation);
    };
  }, []);

  const clearSimulation = () => {
    try {
      localStorage.removeItem(LITURGY_SIM_STORAGE_KEY);
      localStorage.removeItem('ecclesiam_advent_sim_mode');
      window.dispatchEvent(new Event(LITURGY_SIM_EVENT));
    } catch {
      // ignore storage errors
    }
    setSimOverride(null);
  };

  const colorName = simOverride?.colorName || baseColorName;
  const season = simOverride?.season || baseSeason;
  const celebrationName = simOverride?.colorName ? '' : baseCelebrationName;
  const isSimulating = Boolean(simOverride);
  const liturgyValue: LiturgicalContextValue = {
    colorName,
    season,
    celebrationName,
    theme: getLiturgicalColorTheme(colorName),
    isSimulating,
    clearSimulation,
  };

  return (
    <BrandContext.Provider value={logos || DEFAULT_LOGOS}>
      <LiturgicalContext.Provider value={liturgyValue}>
        <SocialLinksContext.Provider value={socialLinks || DEFAULT_SOCIAL_LINKS}>
          {children}
          {isSimulating && !pathname.startsWith('/admin') && (
            <div className="fixed bottom-4 left-4 z-50 print:hidden flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#16181B] text-[#FAF6F0] border border-[#FFA82A]/50 shadow-2xl text-xs">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: liturgyValue.theme.hexSoft }}
              />
              <span className="font-semibold truncate max-w-[200px] sm:max-w-xs">
                Simulação: {season} ({liturgyValue.theme.shortName})
              </span>
              <button
                type="button"
                onClick={clearSimulation}
                className="px-2.5 py-1 rounded-xl bg-[#8B1E22] hover:bg-[#721C24] text-white font-bold cursor-pointer transition-colors shrink-0 min-h-[32px]"
              >
                Sair
              </button>
            </div>
          )}
        </SocialLinksContext.Provider>
      </LiturgicalContext.Provider>
    </BrandContext.Provider>
  );
}

export function useBrandLogos(): BrandLogos {
  return useContext(BrandContext);
}

export function useSocialLinks(): ParishSocialLinks {
  return useContext(SocialLinksContext);
}

export function useLiturgicalContext(): LiturgicalContextValue {
  return useContext(LiturgicalContext);
}

/**
 * Estilo padronizado de botões principais (CTAs) obedecendo exclusivamente ao esquema de cores do Admin.
 */
export function getLiturgicalButtonStyle(_theme?: LiturgicalColorTheme): React.CSSProperties {
  return {
    background: 'linear-gradient(135deg, var(--primary, #8B1E22) 0%, var(--primary-hover, #6E161A) 100%)',
    borderColor: 'rgba(200, 164, 99, 0.40)',
    color: '#FAF6F0',
    boxShadow: '0 12px 24px -10px rgba(45, 26, 22, 0.45)',
  };
}

export function LiturgicalSeasonBadge({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const { season, theme } = useLiturgicalContext();
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-semibold backdrop-blur-sm ${className}`}
      style={{
        borderColor: `${theme.hexSoft}45`,
        backgroundColor: `${theme.hex}24`,
        color: '#FAF6F0',
      }}
      title={theme.colorLabel}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{
          backgroundColor: theme.hexSoft,
          boxShadow: `0 0 8px ${theme.hexSoft}`,
        }}
      />
      <span>{compact ? `${season} • ${theme.shortName}` : `${season} • Cor Litúrgica: ${theme.shortName}`}</span>
    </span>
  );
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
