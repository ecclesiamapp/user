'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronDown, Flame, Heart, Quote, ScrollText } from 'lucide-react';
import { Modal } from '@/components/ui';
import type { SaintOfTheDay } from '@/lib/saint-of-the-day';

interface SaintOfTheDayCardProps {
  initialSaint: SaintOfTheDay;
}

export function SaintOfTheDayCard({ initialSaint }: SaintOfTheDayCardProps) {
  const [saint, setSaint] = useState<SaintOfTheDay>(initialSaint);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function refreshSaintIfNeeded() {
      try {
        const res = await fetch('/api/santo-do-dia');
        if (!res.ok) return;
        const fresh: SaintOfTheDay = await res.json();
        if (isMounted && fresh?.dateKey && fresh.dateKey !== saint.dateKey) {
          setSaint(fresh);
        }
      } catch {
        // Mantém o conteúdo SSR/ISR já carregado sem interromper a leitura
      }
    }

    refreshSaintIfNeeded();
    return () => {
      isMounted = false;
    };
  }, [saint.dateKey]);

  return (
    <>
      <section
        id="santo-do-dia"
        aria-label="Santo do Dia"
        className="relative overflow-hidden rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#FFA82A]/60 transition-all duration-300 shadow-sm"
      >
        {/* Cabeçalho compacto recolhido por padrão: apenas badge + nome do santo */}
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="gaveta-santo-do-dia"
          className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3 min-h-[48px] text-left cursor-pointer hover:bg-[var(--dash-surface-secondary)]/50 transition-colors"
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#8B1E22]/10 dark:bg-[#FFA82A]/15 text-[#8B1E22] dark:text-[#FBBF24] border border-[#8B1E22]/25 dark:border-[#FFA82A]/30 shrink-0">
              <Flame className="w-3.5 h-3.5" />
              <span>Santo do Dia</span>
            </span>

            <h3 className="font-cinzel text-sm sm:text-base font-bold text-[var(--dash-text-primary)] uppercase tracking-wide truncate">
              {saint.name}
            </h3>
          </div>

          <ChevronDown
            className={`w-4 h-4 shrink-0 text-[var(--dash-text-secondary)] transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-[#8B1E22] dark:text-[#FFA82A]' : ''
            }`}
          />
        </button>

        {/* Conteúdo expandido ao clicar */}
        <div
          id="gaveta-santo-do-dia"
          data-open={isExpanded}
          aria-hidden={!isExpanded}
          className={`accordion-panel ${isExpanded ? '' : 'pointer-events-none'}`}
        >
          <div className="accordion-inner">
            <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-[var(--dash-border-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs sm:text-sm font-semibold text-[#8B1E22] dark:text-[#FBBF24]">
                  {saint.title}
                  {saint.patronage ? ` • ${saint.patronage}` : ''} • {saint.displayDate}
                </p>
                <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
                  {saint.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  tabIndex={isExpanded ? 0 : -1}
                  className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#8B1E22]/30 dark:border-[#FFA82A]/40 bg-[#8B1E22]/10 dark:bg-[#FFA82A]/15 hover:bg-[#8B1E22] hover:text-[#FAF6F0] dark:hover:bg-[#FFA82A] dark:hover:text-[#2D1A16] text-[#8B1E22] dark:text-[#FDE68A] text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Ler História e Oração</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={saint.name}
        description={`${saint.title} • ${saint.displayDate}`}
        maxWidth="lg"
      >
        <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1 sm:pr-2 text-sm leading-relaxed text-[var(--dash-text-primary)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#8B1E22]/10 dark:bg-[#FFA82A]/15 text-[#8B1E22] dark:text-[#FBBF24] border border-[#8B1E22]/25 dark:border-[#FFA82A]/30">
              <Flame className="w-3.5 h-3.5" />
              <span>{saint.liturgicalRank}</span>
            </span>
            {saint.patronage && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] border border-[var(--dash-border)]">
                <Heart className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
                <span>{saint.patronage}</span>
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8B1E22] dark:text-[#FBBF24] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Vida e Testemunho</span>
            </span>
            <p className="text-sm sm:text-base text-[var(--dash-text-primary)]/90 leading-relaxed whitespace-pre-line">
              {saint.biography}
            </p>
          </div>

          <blockquote className="p-4 rounded-xl bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/30 border-l-[3px] border-l-[#FFA82A] space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5" />
              <span>Pensamento Espiritual</span>
            </span>
            <p className="font-serif italic text-sm sm:text-base text-[var(--dash-text-primary)] leading-relaxed">
              &ldquo;{saint.quote}&rdquo;
            </p>
          </blockquote>

          <div className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8B1E22] dark:text-[#FBBF24] flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5" />
              <span>Oração do Dia</span>
            </span>
            <p className="text-sm sm:text-base text-[var(--dash-text-primary)]/95 leading-relaxed italic">
              {saint.prayer}
            </p>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#FFA82A] text-xs font-bold text-[var(--dash-text-primary)] transition-colors cursor-pointer"
            >
              Fechar Leitura
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
