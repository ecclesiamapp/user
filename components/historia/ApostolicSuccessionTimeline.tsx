'use client';

import React, { useState, useEffect } from 'react';
import { 
  Cross, 
  Church, 
  Scroll, 
  Crown, 
  Bell, 
  Calendar,
  CheckCircle2,
  ChevronDown,
  Camera,
  Maximize2,
  X,
  MessageSquarePlus
} from 'lucide-react';
import { CATHEDRAL_HISTORICAL_MILESTONES, HistoricalMilestone } from '@/lib/history';
import { HistorySuggestionModal } from './HistorySuggestionModal';

interface ApostolicSuccessionTimelineProps {
  initialMilestones?: HistoricalMilestone[];
}

export function ApostolicSuccessionTimeline({ initialMilestones }: ApostolicSuccessionTimelineProps) {
  const milestoneList = initialMilestones && initialMilestones.length > 0
    ? initialMilestones
    : CATHEDRAL_HISTORICAL_MILESTONES;

  const [openMilestoneId, setOpenMilestoneId] = useState<string | null>(
    milestoneList[0]?.id || null
  );
  const [lightboxMilestone, setLightboxMilestone] = useState<HistoricalMilestone | null>(null);
  const [suggestTarget, setSuggestTarget] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (!lightboxMilestone) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxMilestone(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMilestone]);

  const toggleMilestone = (id: string) => {
    setOpenMilestoneId((prev) => (prev === id ? null : id));
  };

  const getMilestoneIcon = (iconName: HistoricalMilestone['iconName']) => {
    switch (iconName) {
      case 'cross':
        return <Cross className="w-5 h-5" />;
      case 'church':
        return <Church className="w-5 h-5" />;
      case 'scroll':
        return <Scroll className="w-5 h-5" />;
      case 'sparkles':
        return <Cross className="w-5 h-5" />;
      case 'crown':
        return <Crown className="w-5 h-5" />;
      case 'bell':
        return <Bell className="w-5 h-5" />;
      default:
        return <Church className="w-5 h-5" />;
    }
  };

  return (
    <section className="space-y-8">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E22]/10 text-[#8B1E22] text-xs font-bold uppercase tracking-wider">
            Linha do Tempo Centenária
          </span>
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)] mt-1.5">
            Quase um Século de <span className="text-[#8B1E22]">Fé & Comunidade</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] mt-1 max-w-2xl font-sans">
            Acompanhe os principais marcos históricos que transformaram a primitiva capela missionária na majestosa Catedral Diocesana de Colatina.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#8B1E22] bg-[#8B1E22]/10 px-3.5 py-1.5 rounded-xl border border-[#8B1E22]/20">
          <Calendar className="w-4 h-4" />
          <span>1928 — 2026</span>
        </div>
      </div>

      {/* Acordeão Cronológico em Coluna Única */}
      <div className="w-full space-y-3">
        {milestoneList.map((milestone) => {
          const isOpen = milestone.id === openMilestoneId;
          return (
            <div
              key={milestone.id}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? 'bg-[var(--dash-surface)] border-[#8B1E22] shadow-md ring-1 ring-[#8B1E22]/25'
                  : 'bg-[var(--dash-surface)]/75 hover:bg-[var(--dash-surface)] border-[var(--dash-border)]'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleMilestone(milestone.id)}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 min-h-[56px] cursor-pointer"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-gradient-to-br from-[#8B1E22] to-[#5E1417] text-[#FFCC36] shadow-sm'
                        : 'bg-[var(--dash-surface-hover)] text-[var(--dash-text-secondary)]'
                    }`}
                  >
                    {getMilestoneIcon(milestone.iconName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-cinzel text-sm sm:text-base font-bold ${
                          isOpen ? 'text-[#8B1E22] dark:text-[#FFA82A]' : 'text-[var(--dash-text-primary)]'
                        }`}
                      >
                        {milestone.year}
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-[var(--dash-surface-hover)] text-[var(--dash-text-secondary)]">
                        {milestone.era}
                      </span>
                    </div>
                    <h3 className="font-cinzel text-sm sm:text-base font-bold text-[var(--dash-text-primary)] mt-0.5 leading-snug">
                      {milestone.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isOpen && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[var(--dash-text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Memória Documentada</span>
                    </span>
                  )}
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isOpen
                        ? 'rotate-180 text-[#8B1E22] dark:text-[#FFA82A]'
                        : 'text-[var(--dash-text-secondary)] opacity-60'
                    }`}
                  />
                </div>
              </button>

              <div
                data-open={isOpen}
                aria-hidden={!isOpen}
                className={`accordion-panel ${isOpen ? '' : 'pointer-events-none'}`}
              >
                <div className="accordion-inner">
                  <div className="px-4 pb-5 pt-1 sm:px-6 sm:pb-6 space-y-5 border-t border-[var(--dash-border)]/70 relative overflow-hidden">
                  {/* Fundo Decorativo Sutil de Cruz */}
                  <div className="absolute top-2 right-4 text-7xl font-serif text-[var(--dash-border)]/20 select-none pointer-events-none">
                    ✝
                  </div>

                  <p className="text-sm font-semibold text-[#8B1E22] dark:text-[#F87171] pt-3">
                    {milestone.subtitle}
                  </p>

                  <p className="text-sm sm:text-base text-[var(--dash-text-secondary)] leading-relaxed font-sans">
                    {milestone.description}
                  </p>

                  {milestone.imageUrl && (
                    <div className="rounded-xl overflow-hidden border border-[var(--dash-border)] bg-black/40">
                      <button
                        type="button"
                        onClick={() => setLightboxMilestone(milestone)}
                        className="relative w-full block group cursor-pointer focus:outline-none"
                        title="Clique para ampliar a foto"
                      >
                        <img
                          src={milestone.imageUrl}
                          alt={milestone.imageCaption || milestone.title}
                          loading="lazy"
                          className="w-full h-56 sm:h-72 object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/70 text-white text-xs font-bold border border-white/20 shadow-lg">
                            <Maximize2 className="w-4 h-4 text-[#FFCC36]" />
                            <span>Ampliar Foto</span>
                          </span>
                        </div>
                      </button>
                      {milestone.imageCaption && (
                        <p className="p-2.5 bg-[var(--dash-surface-hover)] text-[11px] text-[var(--dash-text-secondary)] italic text-center border-t border-[var(--dash-border)] flex items-center justify-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 shrink-0" />
                          <span>{milestone.imageCaption}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {milestone.highlight && (
                    <div className="p-4 rounded-xl bg-[#8B1E22]/5 dark:bg-[#8B1E22]/15 border-l-4 border-[#8B1E22] dark:border-[#FFA82A] text-xs sm:text-sm font-medium text-[var(--dash-text-primary)] italic">
                      "{milestone.highlight}"
                    </div>
                  )}

                  <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dash-text-secondary)] border-t border-[var(--dash-border)]">
                    <span>Paróquia Sagrado Coração de Jesus • Diocese de Colatina</span>
                    <button
                      type="button"
                      onClick={() => setSuggestTarget({ id: milestone.id, title: `${milestone.year} — ${milestone.title}` })}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer min-h-[36px]"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>Sugerir correção</span>
                    </button>
                  </div>
                </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Lightbox da Foto Histórica */}
      {lightboxMilestone && lightboxMilestone.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMilestone.title}
          onClick={() => setLightboxMilestone(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[var(--dash-surface)] border border-[var(--dash-border)] rounded-2xl overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxMilestone(null)}
              aria-label="Fechar foto ampliada"
              className="absolute top-3 right-3 z-10 w-11 h-11 rounded-xl bg-black/70 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxMilestone.imageUrl}
                alt={lightboxMilestone.imageCaption || lightboxMilestone.title}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>

            <div className="p-4 sm:p-5 bg-[var(--dash-surface)] border-t border-[var(--dash-border)] space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-[#8B1E22] text-[#FFCC36] font-cinzel text-xs font-bold">
                  {lightboxMilestone.year}
                </span>
                <h4 className="font-cinzel text-sm sm:text-base font-bold text-[var(--dash-text-primary)]">
                  {lightboxMilestone.title}
                </h4>
              </div>
              {lightboxMilestone.imageCaption && (
                <p className="text-xs text-[var(--dash-text-secondary)] italic flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  <span>{lightboxMilestone.imageCaption}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <HistorySuggestionModal
        isOpen={Boolean(suggestTarget)}
        onClose={() => setSuggestTarget(null)}
        initialCategory="marco_historico"
        initialTargetId={suggestTarget?.id || ''}
        initialTargetTitle={suggestTarget?.title || ''}
      />
    </section>
  );
}
