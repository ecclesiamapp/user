'use client';

import React, { useState, useEffect } from 'react';
import { CathedralHeader } from '@/components/layout/CathedralHeader';
import { HomeHeroSection } from '@/components/home/HomeHeroSection';
import { CathedralCentenaryBanner } from '@/components/home/CathedralCentenaryBanner';
import { UnifiedLiturgicalBlock } from '@/components/liturgy/UnifiedLiturgicalBlock';
import type { SaintOfTheDay } from '@/lib/saint-of-the-day';

interface CathedralHeroPortalProps {
  parishName?: string;
  dioceseName?: string;
  whatsappNumber?: string;
  initialSaint: SaintOfTheDay;
  milestonesCount?: number;
}

export function CathedralHeroPortal({
  parishName = 'Catedral do Sagrado Coração de Jesus',
  dioceseName = 'Diocese de Colatina',
  whatsappNumber = '552737221234',
  initialSaint,
  milestonesCount = 0,
}: CathedralHeroPortalProps) {
  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/youtube/latest-live')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isLive?: boolean } | null) => {
        if (active && data && typeof data.isLive === 'boolean') {
          setIsLive(data.isLive);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* 1. Header Translúcido St. Patrick's com Gatilho Conectado */}
      <CathedralHeader
        parishName={parishName}
        dioceseName={dioceseName}
        whatsappNumber={whatsappNumber}
        onOpenLiveVideo={() => setIsLiveModalOpen(true)}
      />

      {/* 2. Hero Monumental com Vídeo Ambiente e Floating Schedule Card */}
      <HomeHeroSection
        parishName={parishName}
        dioceseName={dioceseName}
        isLive={isLive}
        isLiveModalOpen={isLiveModalOpen}
        setIsLiveModalOpen={setIsLiveModalOpen}
      />

      {/* 2.5 Bloco Litúrgico Unificado: Faixa (Gaveta 01 Liturgia) + Gaveta 02 Santo do Dia */}
      <UnifiedLiturgicalBlock initialSaint={initialSaint} />

      {/* 3. Bloco Monumental do Centenário da Catedral (100 Anos • 1 Século, 12 Comunidades) */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 w-full">
        <CathedralCentenaryBanner milestonesCount={milestonesCount} />
      </div>
    </>
  );
}

