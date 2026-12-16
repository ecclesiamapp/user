'use client';

import React, { useState } from 'react';
import { MessageSquarePlus, Scroll } from 'lucide-react';
import { HistorySuggestionModal } from './HistorySuggestionModal';

interface HistoryContributionBannerProps {
  parishId?: string;
}

export function HistoryContributionBanner({
  parishId = 'c0000000-0000-0000-0000-000000000001',
}: HistoryContributionBannerProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B1E22] dark:text-[#FFA82A]">
            <Scroll className="w-3.5 h-3.5" />
            <span>Memória Viva da Comunidade</span>
          </span>
          <h3 className="font-cinzel text-xl sm:text-2xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)]">
            Colabore com a Memória da Catedral
          </h3>
          <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] leading-relaxed">
            Notou alguma data, nome ou detalhe histórico que possa ser aperfeiçoado, ou guarda uma fotografia antiga dos nossos párocos e celebrações? Envie sua contribuição para nossa equipe paroquial.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs sm:text-sm font-bold transition-all shadow-sm min-h-[44px] shrink-0 cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Sugerir Correção ou Enviar Acervo</span>
        </button>
      </section>

      <HistorySuggestionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        parishId={parishId}
        initialCategory="novo_fato"
      />
    </>
  );
}
