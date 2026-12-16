'use client';

import React, { useState } from 'react';
import { Crown, User, Award, ShieldCheck, Heart, Maximize2, Landmark, MessageSquarePlus } from 'lucide-react';
import { BISHOPS_SUCCESSION, PARISH_PRIESTS_SUCCESSION, BishopSuccession, PastorSuccession } from '@/lib/history';
import { BishopDetailModal } from './BishopDetailModal';
import { CathedralCurrentClergyGrid } from './CathedralCurrentClergyGrid';
import { ParishImage } from '@/components/ui/ParishImage';
import { useBrandLogos } from '@/components/brand/BrandContext';
import { HistorySuggestionModal } from './HistorySuggestionModal';

interface BishopsAndPastorsGalleryProps {
  initialBishops?: BishopSuccession[];
  initialPastors?: PastorSuccession[];
}

export function BishopsAndPastorsGallery({ initialBishops, initialPastors }: BishopsAndPastorsGalleryProps) {
  const [activeTab, setActiveTab] = useState<'bishops' | 'pastors'>('bishops');
  const [selectedBishop, setSelectedBishop] = useState<BishopSuccession | null>(null);
  const [suggestTarget, setSuggestTarget] = useState<{ id: string; title: string } | null>(null);
  const logos = useBrandLogos();

  const renderPortraitFallback = (alt: string) =>
    logos.main_url ? (
      <img
        src={logos.main_url}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-contain p-2.5 opacity-45 brightness-115"
      />
    ) : (
      <ParishImage
        src={null}
        alt={alt}
        variant="portrait"
        loading="lazy"
        className="w-full h-full object-cover object-center"
      />
    );

  const bishopsList = initialBishops && initialBishops.length > 0
    ? initialBishops
    : BISHOPS_SUCCESSION;

  const pastorsList = initialPastors && initialPastors.length > 0
    ? initialPastors
    : PARISH_PRIESTS_SUCCESSION;

  return (
    <section className="space-y-8 overflow-hidden">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[#8B1E22] dark:text-[#FFA82A] text-xs font-bold uppercase tracking-wider block">
            Sucessão Apostólica & Governo Pastoral
          </span>
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)] mt-1.5">
            Os Pastores da <span className="text-[#8B1E22] dark:text-[#FFA82A]">Nossa Igreja</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] mt-1 max-w-2xl font-sans">
            A sucessão episcopal diocesana e o zelo dos párocos que edificaram a história pastoral da Catedral do Sagrado Coração de Jesus.
          </p>
        </div>

        {/* Abas Alternadoras Responsivas (Mobile-First) */}
        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-[var(--dash-surface)] rounded-xl border border-[var(--dash-border)] shrink-0">
          <button
            onClick={() => setActiveTab('bishops')}
            type="button"
            className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 min-h-[44px] cursor-pointer ${
              activeTab === 'bishops'
                ? 'bg-gradient-to-r from-[#8B1E22] to-[#5E1417] text-[#FFCC36] shadow-sm'
                : 'text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)]'
            }`}
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Bispos ({bishopsList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('pastors')}
            type="button"
            className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 min-h-[44px] cursor-pointer ${
              activeTab === 'pastors'
                ? 'bg-gradient-to-r from-[#8B1E22] to-[#5E1417] text-[#FFCC36] shadow-sm'
                : 'text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)]'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Párocos ({pastorsList.length})</span>
          </button>
        </div>
      </div>

      {/* Conteúdo Aba 1: Bispos Diocesanos com Retratos Oficiais em 4:5 */}
      {activeTab === 'bishops' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
          {bishopsList.map((bishop) => (
            <div
              key={bishop.id}
              className={`rounded-2xl border p-5 sm:p-7 flex flex-col justify-between transition-all relative overflow-hidden ${
                bishop.isCurrent
                  ? 'bg-[var(--dash-surface)] border-[#FFA82A] ring-1 ring-[#FFA82A]/30 shadow-md'
                  : 'bg-[var(--dash-surface)]/80 border-[var(--dash-border)] hover:border-[#8B1E22]/40'
              }`}
            >
              {/* Badges Flutuantes de Status (Bispo Atual / In Memoriam) */}
              <div className="flex items-center justify-end gap-2 mb-3">
                {bishop.isCurrent && (
                  <span className="bg-gradient-to-l from-[#FFA82A] to-[#FFCC36] text-[#2D1A16] px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-xs">
                    <span>Bispo Diocesano Atual</span>
                  </span>
                )}
                {bishop.inMemoriam && (
                  <span className="px-2.5 py-0.5 rounded-md bg-stone-900/80 dark:bg-stone-800 border border-stone-600/50 text-stone-200 text-[10px] font-serif font-bold tracking-wider flex items-center gap-1">
                    <span>✝ In Memoriam</span>
                    {bishop.deceasedYear && <span>({bishop.deceasedYear})</span>}
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {/* Linha com Retrato Canônico 4:5 e Identificação */}
                <div className="flex items-start gap-4 sm:gap-5">
                  {bishop.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => setSelectedBishop(bishop)}
                      className="relative shrink-0 group cursor-pointer focus:outline-none"
                      title="Clique para ver o retrato e detalhes oficiais"
                    >
                      <div className="w-24 sm:w-28 aspect-[4/5] rounded-xl overflow-hidden border-2 border-[#C8A463]/50 shadow-md bg-stone-900 relative">
                        <ParishImage
                          src={bishop.imageUrl}
                          alt={bishop.name}
                          variant="portrait"
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <Maximize2 className="w-4 h-4 drop-shadow-md" />
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 p-1 rounded-md bg-[#8B1E22] text-[#FFCC36] shadow-xs">
                        <Crown className="w-3 h-3" />
                      </div>
                    </button>
                  ) : (
                    <div className="w-24 sm:w-28 aspect-[4/5] rounded-xl overflow-hidden border border-[#C8A463]/35 shadow-xs bg-[var(--dash-surface-secondary)] shrink-0 relative">
                      {renderPortraitFallback(bishop.name)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#B75319] block truncate">
                      {bishop.orderLabel}
                    </span>
                    <h3 className="font-cinzel text-base sm:text-xl font-bold text-[var(--dash-text-primary)] leading-snug">
                      {bishop.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] mt-0.5">
                      {bishop.period}
                    </p>
                    <p className="text-[11px] text-[var(--dash-text-secondary)] mt-0.5">
                      {bishop.title}
                    </p>
                  </div>
                </div>

                {/* Lema Episcopal */}
                <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C8A463] uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>Lema Episcopal</span>
                  </div>
                  <p className="font-serif italic text-xs sm:text-sm font-semibold text-[var(--dash-text-primary)]">
                    "{bishop.motto}"
                  </p>
                  <p className="text-[11px] text-[var(--dash-text-secondary)]">
                    {bishop.mottoTranslation}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] leading-relaxed font-sans">
                  {bishop.summary}
                </p>

                {/* Realizações Notáveis */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--dash-text-secondary)]">
                    Marcos do Ministério:
                  </span>
                  <ul className="space-y-1 text-xs text-[var(--dash-text-primary)]">
                    {bishop.achievements.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A] shrink-0 mt-0.5" />
                        <span className="leading-tight">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dash-text-secondary)]">
                <span>Diocese de Colatina • Cátedra Episcopal</span>
                <button
                  type="button"
                  onClick={() => setSuggestTarget({ id: bishop.id, title: bishop.name })}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer min-h-[36px]"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Sugerir correção</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Conteúdo Aba 2: Censo Histórico de Párocos da Catedral & Clero Ativo */}
      {activeTab === 'pastors' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastorsList.map((pastor) => (
              <div
                key={pastor.id}
                className={`rounded-2xl border p-5 sm:p-7 flex flex-col justify-between transition-all ${
                  pastor.isCurrent
                    ? 'bg-[var(--dash-surface)] border-[#8B1E22] ring-1 ring-[#8B1E22]/30 shadow-md'
                    : 'bg-[var(--dash-surface)]/80 border-[var(--dash-border)] hover:border-[#8B1E22]/40'
                }`}
              >
                <div className="space-y-3">
                  {/* Badges de Status (Pároco Atual / In Memoriam) */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B75319]">
                      {pastor.role}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {pastor.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#8B1E22]/10 text-[#8B1E22] dark:text-[#FFA82A] text-[10px] font-extrabold uppercase tracking-wide">
                          Pároco Atual
                        </span>
                      )}
                      {pastor.inMemoriam && (
                        <span className="px-2.5 py-0.5 rounded-md bg-stone-900/80 dark:bg-stone-800 border border-stone-600/50 text-stone-200 text-[10px] font-serif font-bold tracking-wider flex items-center gap-1">
                          <span>✝ In Memoriam</span>
                          {pastor.deceasedYear && <span>({pastor.deceasedYear})</span>}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Linha com Foto 4:5 (ou fallback Catedral) e Títulos */}
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-20 sm:w-24 aspect-[4/5] rounded-xl overflow-hidden shrink-0 relative select-none ${
                        pastor.imageUrl
                          ? 'border-2 border-[#C8A463]/50 shadow-md bg-stone-900'
                          : 'border border-[#C8A463]/35 shadow-xs bg-[var(--dash-surface-secondary)]'
                      }`}
                    >
                      {pastor.imageUrl ? (
                        <ParishImage
                          src={pastor.imageUrl}
                          alt={pastor.name}
                          variant="portrait"
                          loading="lazy"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        renderPortraitFallback(pastor.name)
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-cinzel text-base sm:text-xl font-bold text-[var(--dash-text-primary)] leading-snug">
                        {pastor.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] mt-0.5">
                        {pastor.period}
                      </p>
                    </div>
                  </div>

                  {/* Nota Solene de Cripta da Catedral (Ex: Cônego Geraldo Meyers) */}
                  {pastor.cryptNote && (
                    <div className="p-2.5 rounded-xl bg-[#8B1E22]/10 border border-[#8B1E22]/20 text-[11px] text-[#8B1E22] dark:text-[#FFA82A] font-semibold flex items-center gap-2">
                      <Landmark className="w-3.5 h-3.5 shrink-0" />
                      <span>{pastor.cryptNote}</span>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] leading-relaxed font-sans">
                    {pastor.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dash-text-secondary)]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Heart className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A] shrink-0" />
                    <span className="truncate">Zelo pastoral pelo Sagrado Coração</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSuggestTarget({ id: pastor.id, title: pastor.name })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer shrink-0 min-h-[36px]"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span>Sugerir correção</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Grid Nobre do Clero Paroquial em Atividade */}
          <CathedralCurrentClergyGrid />
        </div>
      )}

      {/* Modal de Detalhamento Solene do Bispo */}
      <BishopDetailModal
        bishop={selectedBishop}
        onClose={() => setSelectedBishop(null)}
      />

      <HistorySuggestionModal
        isOpen={Boolean(suggestTarget)}
        onClose={() => setSuggestTarget(null)}
        initialCategory="pastor_bispo"
        initialTargetId={suggestTarget?.id || ''}
        initialTargetTitle={suggestTarget?.title || ''}
      />
    </section>
  );
}
