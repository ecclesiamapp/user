import React from 'react';
import Link from 'next/link';
import { ChevronRight, Sparkles, Landmark } from 'lucide-react';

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
      <div className="rounded-3xl border border-[#B47F18]/35 bg-[var(--dash-surface)] shadow-xl overflow-hidden transition-colors duration-200">
        {/* Banner Monumental 16:9 */}
        <div className="relative w-full aspect-video max-h-[520px] bg-[#ECEBD9] overflow-hidden">
          <img
            src="/images/home/centenario-banner.webp"
            alt="100 Anos — Paróquia Sagrado Coração de Jesus • Colatina - ES"
            loading="lazy"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Barra Editorial Híbrida & CTA para /historia */}
        <div className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-t border-[var(--dash-border)] bg-[var(--dash-surface)]">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#681317]/10 dark:bg-[#B47F18]/15 border border-[#681317]/25 dark:border-[#B47F18]/35 text-[#681317] dark:text-[#FBBF24] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>1 Século • 12 Comunidades</span>
              </span>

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
              href="/historia"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#681317] hover:bg-[#8B1E22] text-[#FAF6F0] text-xs sm:text-sm font-bold shadow-md transition-all min-h-[44px]"
            >
              <span>Explorar Nossa História</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
