import React from 'react';
import { Sparkles } from 'lucide-react';
import { JUBILEE_MOTTO } from '@/lib/jubilee';

/**
 * Cantoneira ornamental dourada inspirada no cartaz oficial do Ano Jubilar Paroquial.
 */
export function JubileeCornerOrnament({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const posClasses: Record<typeof position, string> = {
    'top-left': 'top-2.5 left-2.5',
    'top-right': 'top-2.5 right-2.5 -scale-x-100',
    'bottom-left': 'bottom-2.5 left-2.5 -scale-y-100',
    'bottom-right': 'bottom-2.5 right-2.5 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      className={`pointer-events-none absolute w-7 h-7 sm:w-8 sm:h-8 text-[#B47F18]/75 ${posClasses[position]}`}
      fill="none"
    >
      <path
        d="M2 34V10C2 5.58172 5.58172 2 10 2H34"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7 26V12C7 9.23858 9.23858 7 12 7H26"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <circle cx="9.5" cy="9.5" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * Selo oficial do Centenário / Ano Jubilar (1927–2027).
 */
export function JubileeSealBadge({ label = '100 Anos • 24/12/2026 a 24/12/2027' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#681317] text-[#FAF6F0] border border-[#C8A463]/70 text-xs font-bold uppercase tracking-wider shadow-xs">
      <Sparkles className="w-3.5 h-3.5 text-[#FFCC36] shrink-0" />
      <span>{label}</span>
    </span>
  );
}

/**
 * Faixa inferior bordô oficial do Ano Jubilar com lema e identificação paroquial.
 */
export function JubileeMottoFooterStrip({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`w-full bg-[#681317] text-[#FAF6F0] border-t border-[#C8A463]/60 text-center ${
        compact ? 'px-4 py-2.5' : 'px-5 py-3.5'
      }`}
    >
      <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
        Diocese de Colatina • Paróquia Sagrado Coração de Jesus • Catedral • Colatina-ES
      </p>
      <p className="text-xs sm:text-sm italic text-[#FAF6F0]/95 mt-0.5">
        &ldquo;{JUBILEE_MOTTO}&rdquo;
      </p>
    </div>
  );
}
