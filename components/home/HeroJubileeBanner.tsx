'use client';

import React from 'react';
import Link from 'next/link';

/**
 * Estandarte oficial do Centenário (100 Anos) no Hero da Home.
 * - Desktop/Tablet (md+): pendurado na barra do Header com animação GPU realista de desenrolar.
 * - Mobile (< md): selo compacto clicável acima do título para preservar leitura sem sobreposição.
 */
function JubileeStandardArtwork() {
  return (
    <div className="relative drop-shadow-[0_16px_26px_rgba(0,0,0,0.48)]">
      {/* Tecido desenrolando de cima para baixo a partir da haste dourada */}
      <div className="relative overflow-hidden animate-jubilee-banner-unroll">
        <img
          src="/images/home/estandarte-hero-100-anos.webp"
          alt="Estandarte 100 Anos — Paróquia Sagrado Coração de Jesus"
          width={885}
          height={1000}
          className="w-full h-auto block select-none"
        />
      </div>
    </div>
  );
}

export function HeroJubileeBannerDesktop() {
  return (
    <div className="hidden md:block absolute inset-x-0 top-[76px] z-20 pointer-events-none">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative flex justify-start text-left">
        <Link
          href="/ano-jubilar"
          aria-label="100 Anos • Ver Programação do Ano Jubilar Paroquial"
          title="100 Anos • Programação do Ano Jubilar (2026–2027)"
          className="pointer-events-auto group inline-block w-[144px] lg:w-[168px] xl:w-[186px] origin-top animate-jubilee-banner-sway transition-transform duration-500 hover:rotate-[1.5deg] focus-visible:outline-2 focus-visible:outline-[#FFCC36] rounded-b-xl"
        >
          <JubileeStandardArtwork />
        </Link>
      </div>
    </div>
  );
}

export function HeroJubileeBannerMobileBadge() {
  return (
    <div className="md:hidden absolute inset-x-0 top-[76px] z-20 pointer-events-none flex justify-center">
      <Link
        href="/ano-jubilar"
        aria-label="100 Anos • Ver Programação do Ano Jubilar Paroquial"
        title="100 Anos • Programação do Ano Jubilar (2026–2027)"
        className="pointer-events-auto inline-block w-[112px] min-h-[44px] origin-top animate-jubilee-banner-sway active:scale-95 transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-[#FFCC36] rounded-b-xl"
      >
        <JubileeStandardArtwork />
      </Link>
    </div>
  );
}
