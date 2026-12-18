'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useLiturgicalContext } from '@/components/brand/BrandContext';
import { getLiturgicalStripLabel, LiturgicalColorTheme } from '@/lib/liturgy';

interface LiturgicalGradientStripProps {
  themeOverride?: LiturgicalColorTheme;
  labelOverride?: string;
  className?: string;
  onClick?: () => void;
  isExpanded?: boolean;
}

/**
 * Faixa degradê de 10px de espessura com plaquinha centralizada exibindo
 * o Tempo Litúrgico ou o Santo Mártir/Festa do dia.
 * Referência litúrgica única do portal principal e dos mini-sites.
 */
export function LiturgicalGradientStrip({
  themeOverride,
  labelOverride,
  className = '',
  onClick,
  isExpanded = false,
}: LiturgicalGradientStripProps) {
  const { colorName, season, celebrationName, theme: contextTheme } = useLiturgicalContext();
  const theme = themeOverride || contextTheme;
  const displayLabel =
    labelOverride || getLiturgicalStripLabel(season, celebrationName, colorName);
  const isLight = theme.color === 'branco';

  return (
    <div
      className={`relative w-full flex items-center justify-center py-3 select-none ${className}`}
      aria-label={`Tempo Litúrgico: ${displayLabel}`}
    >
      {/* Faixa degradê horizontal de 10px de espessura */}
      <div
        aria-hidden="true"
        className="w-full h-[10px] rounded-full"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${theme.hex} 18%, ${theme.hexSoft} 50%, ${theme.hex} 82%, transparent 100%)`,
        }}
      />

      {/* Plaquinha centralizada sobre a faixa */}
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-expanded={isExpanded}
          aria-controls="gaveta-liturgia-diaria"
          className="absolute z-10 inline-flex items-center gap-2 px-4 py-1.5 min-h-[36px] rounded-full text-xs font-bold uppercase tracking-wider shadow-md border transition-transform hover:scale-105 cursor-pointer"
          style={{
            background: `linear-gradient(135deg, ${theme.hex} 0%, ${theme.hexSoft} 100%)`,
            borderColor: isLight ? '#D5C7B2' : `${theme.hexSoft}`,
            color: isLight ? '#2D1A16' : '#FAF6F0',
          }}
          title={isExpanded ? 'Recolher Liturgia Diária' : 'Abrir Liturgia Diária'}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: isLight ? '#8B1E22' : '#FAF6F0',
            }}
          />
          <span className="truncate max-w-[230px] sm:max-w-md">{displayLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      ) : (
        <Link
          href="/agenda-liturgica"
          className="absolute z-10 inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md border transition-transform hover:scale-105"
          style={{
            background: `linear-gradient(135deg, ${theme.hex} 0%, ${theme.hexSoft} 100%)`,
            borderColor: isLight ? '#D5C7B2' : `${theme.hexSoft}`,
            color: isLight ? '#2D1A16' : '#FAF6F0',
          }}
          title="Ver Agenda Litúrgica"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: isLight ? '#8B1E22' : '#FAF6F0',
            }}
          />
          <span className="truncate max-w-[260px] sm:max-w-md">{displayLabel}</span>
        </Link>
      )}
    </div>
  );
}
