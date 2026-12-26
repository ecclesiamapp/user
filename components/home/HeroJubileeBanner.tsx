'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ChevronRight } from 'lucide-react';

/**
 * Estandarte oficial do Centenário (100 Anos) no Hero da Home.
 * - Desktop/Tablet (md+): pendurado na barra do Header com animação GPU realista de desenrolar.
 * - Mobile (< md): selo compacto clicável acima do título para preservar leitura sem sobreposição.
 */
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

            {/* Rolo cilíndrico sutil com sombra/brilho acompanhando a borda durante o desenrolar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[12%] h-3 rounded-full bg-gradient-to-b from-black/25 via-white/35 to-black/35 blur-[1px] animate-jubilee-roll-creases"
            />
          </div>
        </Link>
      </div>
    </div>
  );
}

export function HeroJubileeBannerMobileBadge() {
  return (
    <Link
      href="/ano-jubilar"
      className="md:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4A0C0F]/85 hover:bg-[#681317] border border-[#C8A463]/60 text-[#FDE68A] text-xs font-bold uppercase tracking-wider shadow-md min-h-[44px] transition-colors"
    >
      <Sparkles className="w-3.5 h-3.5 text-[#FFCC36] shrink-0" />
      <span>100 Anos • Ano Jubilar</span>
      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
    </Link>
  );
}
