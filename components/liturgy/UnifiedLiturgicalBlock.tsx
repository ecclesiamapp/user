'use client';

import React, { useState } from 'react';
import { LiturgicalGradientStrip } from '@/components/liturgy/LiturgicalGradientStrip';
import { LiturgicalBanner } from '@/components/liturgy/LiturgicalBanner';
import { SaintOfTheDayCard } from '@/components/liturgy/SaintOfTheDayCard';
import type { SaintOfTheDay } from '@/lib/saint-of-the-day';

interface UnifiedLiturgicalBlockProps {
  initialSaint: SaintOfTheDay;
}

/**
 * Bloco Litúrgico Unificado da Home:
 * 01. Faixa do Tempo Litúrgico atuando como gaveta (accordion) fechada para a Liturgia Diária.
 * 02. Gaveta do Santo do Dia logo abaixo, recolhida com apenas o nome do santo à vista.
 */
export function UnifiedLiturgicalBlock({ initialSaint }: UnifiedLiturgicalBlockProps) {
  const [isLiturgyOpen, setIsLiturgyOpen] = useState(false);

  return (
    <div
      id="bloco-liturgico-unificado"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-5 space-y-2.5 w-full"
    >
      {/* 01. Faixa de Cor Litúrgica + Gaveta da Liturgia Diária (fechada por padrão) */}
      <div className="space-y-2.5">
        <LiturgicalGradientStrip
          onClick={() => setIsLiturgyOpen((prev) => !prev)}
          isExpanded={isLiturgyOpen}
        />

        <div
          id="gaveta-liturgia-diaria"
          data-open={isLiturgyOpen}
          aria-hidden={!isLiturgyOpen}
          inert={!isLiturgyOpen}
          className={`accordion-panel w-full ${isLiturgyOpen ? '' : 'pointer-events-none'}`}
        >
          <div className="accordion-inner">
            <LiturgicalBanner />
          </div>
        </div>
      </div>

      {/* 02. Gaveta do Santo do Dia (recolhida por padrão com apenas o nome do santo) */}
      <SaintOfTheDayCard initialSaint={initialSaint} />
    </div>
  );
}
