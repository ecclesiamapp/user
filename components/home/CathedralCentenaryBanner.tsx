import React from 'react';
import Link from 'next/link';
import { ChevronRight, Landmark } from 'lucide-react';
import {
  JubileeCornerOrnament,
  JubileeMottoFooterStrip,
  JubileeSealBadge,
} from '@/components/jubilee/JubileeBrandElements';

interface CathedralCentenaryBannerProps {
  milestonesCount?: number;
}

/**
 * Bloco do Centenário da Catedral (TASK-92).
 * Substitui a antiga seção dedicada do YouTube na 2ª dobra da Home,
 * exibindo o banner oficial comemorativo (100 Anos • 1 Século, 12 Comunidades)
 * com manifesto pastoral e acesso direto ao acervo histórico (/historia).
 */
export function CathedralCentenaryBanner({ milestonesCount = 0 }: CathedralCentenaryBannerProps) {
  return (
    <section id="centenario" aria-label="Centenário da Catedral" className="w-full">
      <div className="relative rounded-3xl border-2 border-[#B47F18]/55 bg-[#FBF7EE] dark:bg-[var(--dash-surface)] shadow-xl overflow-hidden transition-colors duration-200">
        {/* Banner Monumental 16:9 clicável para /ano-jubilar */}
        <Link
          href="/ano-jubilar"
          aria-label="Acessar Programação do Ano Jubilar Paroquial"
          className="group block relative w-full aspect-video max-h-[520px] bg-[#ECEBD9] overflow-hidden cursor-pointer"
        >
          <img
            src="/images/home/centenario-banner.webp"
            alt="100 Anos — Paróquia Sagrado Coração de Jesus • Colatina - ES"
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-[1.015] transition-transform duration-500"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#681317]/35 to-transparent" />
        </Link>

        {/* Barra Editorial Híbrida & CTA para /historia e /ano-jubilar */}
        <div className="relative p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-t border-[#B47F18]/35 bg-[#FBF7EE] dark:bg-[var(--dash-surface)]">
          <JubileeCornerOrnament position="top-left" />
          <JubileeCornerOrnament position="top-right" />
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <JubileeSealBadge label="1 Século • 12 Comunidades" />

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dash-text-secondary)]">
                <Landmark className="w-3.5 h-3.5 text-[#B47F18]" />
                <span>
                  {milestonesCount > 0
                    ? `${milestonesCount} marcos históricos no acervo oficial`
                    : '1928 • 1952 • 1990 • Rumo ao Centenário'}
                </span>
              </span>
            </div>

            <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed font-sans">
              Cem anos de fé que irradia em Colatina. Da Matriz de 1928 ao projeto de Benedito
              Calixto Neto (1952) e à Catedral Diocesana (1990), celebramos a caminhada do povo
              de Deus nas doze comunidades da paróquia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/ano-jubilar"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#B47F18]/50 bg-[#B47F18]/10 hover:bg-[#B47F18]/20 text-[#681317] dark:text-[#FBBF24] text-xs sm:text-sm font-bold transition-all min-h-[44px]"
            >
              <span>Programação do Ano Jubilar</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              href="/historia"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#681317] hover:bg-[#8B1E22] text-[#FAF6F0] text-xs sm:text-sm font-bold shadow-md transition-all min-h-[44px]"
            >
              <span>Explorar Nossa História</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <JubileeMottoFooterStrip compact />
      </div>
    </section>
  );
}
