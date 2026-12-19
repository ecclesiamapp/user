'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  FileText,
  Eye,
  Download,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { createClient } from '@/utils/supabase/client';
import {
  NormalizedBooklet,
  filterArchiveBooklets,
  formatCelebrationDatePtBr,
  getBrasiliaTodayIso,
} from '@/lib/liturgy/booklets';
import { BookletPreviewModal } from './BookletPreviewModal';

interface BookletsArchiveClientProps {
  initialBooklets: NormalizedBooklet[];
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function BookletsArchiveClient({ initialBooklets }: BookletsArchiveClientProps) {
  const todayIso = useMemo(() => getBrasiliaTodayIso(), []);
  const [todayYear, todayMonth] = useMemo(() => {
    const [y, m] = todayIso.split('-').map(Number);
    return [y || 2026, (m || 12) - 1];
  }, [todayIso]);

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'upcoming' | 'past'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);
  const [calYear, setCalYear] = useState<number>(todayYear);
  const [calMonth, setCalMonth] = useState<number>(todayMonth);
  const [selectedBooklet, setSelectedBooklet] = useState<NormalizedBooklet | null>(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);

  const bookletDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const b of initialBooklets) {
      if (b.celebrationDateIso) set.add(b.celebrationDateIso);
    }
    return set;
  }, [initialBooklets]);

  const filteredBooklets = useMemo(
    () =>
      filterArchiveBooklets(initialBooklets, {
        query,
        scope,
        selectedDateIso,
        todayIso,
      }),
    [initialBooklets, query, scope, selectedDateIso, todayIso]
  );

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(calYear, calMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
    const cells: ({ day: number; iso: string } | null)[] = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: `${calYear}-${pad2(calMonth + 1)}-${pad2(d)}`,
      });
    }
    return cells;
  }, [calYear, calMonth]);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleDownload = (booklet: NormalizedBooklet) => {
    setDownloadSuccessId(booklet.id);
    if (booklet.pdfUrl && booklet.pdfUrl !== '#') {
      window.open(booklet.pdfUrl, '_blank', 'noopener,noreferrer');
      if (!booklet.id.startsWith('cathedral-')) {
        try {
          const supabase = createClient();
          supabase.rpc('increment_booklet_downloads', { booklet_id: booklet.id }).then(() => {});
        } catch {
          // Ignora silenciosamente
        }
      }
    }
    setTimeout(() => setDownloadSuccessId(null), 3000);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna Esquerda: Busca + Calendário Clicável */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          {/* Busca & Filtro Temporal */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-xs space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--dash-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar solenidade, domingo ou tema..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-xs sm:text-sm text-[var(--dash-text-primary)] placeholder-[var(--dash-text-muted)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 min-h-[44px]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'upcoming', label: 'Próximos' },
                { id: 'past', label: 'Anteriores' },
              ].map((tab) => {
                const active = scope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScope(tab.id as typeof scope)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] cursor-pointer ${
                      active
                        ? 'bg-[#8B1E22] text-[#FAF6F0] shadow-xs'
                        : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] border border-[var(--dash-border)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calendário Clicável */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
                className="p-2 rounded-xl border border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="text-center">
                <span className="font-cinzel text-sm font-bold text-[var(--dash-text-primary)]">
                  {MONTH_NAMES[calMonth]} {calYear}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Próximo mês"
                className="p-2 rounded-xl border border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--dash-text-muted)] pt-1">
              {WEEKDAYS.map((w) => (
                <span key={w} className="py-1">
                  {w}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const hasBooklet = bookletDatesSet.has(cell.iso);
                const isSelected = selectedDateIso === cell.iso;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={!hasBooklet}
                    onClick={() => setSelectedDateIso(isSelected ? null : cell.iso)}
                    title={
                      hasBooklet
                        ? `Ver folheto de ${formatCelebrationDatePtBr(cell.iso)}`
                        : 'Sem folheto cadastrado nesta data'
                    }
                    className={`relative h-9 rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#8B1E22] text-[#FAF6F0] font-bold shadow-xs cursor-pointer'
                        : hasBooklet
                        ? 'bg-[#FFA82A]/15 text-[#8B1E22] dark:text-[#FFCC36] border border-[#FFA82A]/40 hover:bg-[#FFA82A]/25 font-bold cursor-pointer'
                        : isToday
                        ? 'border border-[var(--dash-border)] text-[var(--dash-text-primary)] opacity-70 cursor-default'
                        : 'text-[var(--dash-text-muted)] opacity-45 cursor-default'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasBooklet && !isSelected && (
                      <span className="w-1 h-1 rounded-full bg-[#8B1E22] dark:bg-[#FFCC36] mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[var(--dash-border-subtle)] flex items-center justify-between gap-2 text-[11px] text-[var(--dash-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFA82A] inline-block" />
                <span>Dias destacados têm folheto</span>
              </span>
              {selectedDateIso && (
                <button
                  type="button"
                  onClick={() => setSelectedDateIso(null)}
                  className="inline-flex items-center gap-1 font-bold text-[#8B1E22] dark:text-[#FFCC36] hover:underline cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Coluna Direita: Lista de Folhetos */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)]">
              Exibindo <strong className="text-[var(--dash-text-primary)]">{filteredBooklets.length}</strong>{' '}
              {filteredBooklets.length === 1 ? 'folheto encontrado' : 'folhetos encontrados'}
              {selectedDateIso ? ` para ${formatCelebrationDatePtBr(selectedDateIso)}` : ''}
            </p>
            {selectedDateIso && (
              <button
                type="button"
                onClick={() => setSelectedDateIso(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8B1E22]/10 text-[#8B1E22] dark:text-[#FFCC36] text-xs font-bold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Mostrar todas as datas</span>
              </button>
            )}
          </div>

          {filteredBooklets.length === 0 ? (
            <div className="p-10 text-center rounded-2xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-2">
              <FileText className="w-8 h-8 mx-auto text-[var(--dash-text-muted)]" />
              <p className="font-cinzel text-base font-bold text-[var(--dash-text-primary)]">
                Nenhum folheto encontrado
              </p>
              <p className="text-xs text-[var(--dash-text-secondary)]">
                Tente limpar o filtro de data ou buscar por outro termo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBooklets.map((booklet) => {
                const isUpcoming = booklet.celebrationDateIso >= todayIso;
                return (
                  <Card
                    key={booklet.id}
                    className={`flex flex-col justify-between space-y-4 ${
                      isUpcoming
                        ? 'border-amber-500/40 hover:border-amber-500/70'
                        : 'hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <Badge variant={isUpcoming ? 'active' : 'default'}>
                          {booklet.sundayLabel}
                        </Badge>
                        <span className="text-xs text-[var(--dash-text-secondary)] flex items-center gap-1">
                          <CalendarIcon className="w-3.5 h-3.5" />
                          {booklet.celebrationDateFormatted}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-sm leading-snug text-[var(--dash-text-primary)]">
                          {booklet.title}
                        </h3>
                        <p className="text-xs text-[var(--dash-text-secondary)] italic mt-1 line-clamp-2">
                          Tema: {booklet.theme}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[var(--dash-border)] flex items-center justify-between gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBooklet(booklet)}
                        className="text-xs flex-1 min-h-[44px]"
                        icon={<Eye className="w-3.5 h-3.5" />}
                      >
                        Visualizar
                      </Button>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleDownload(booklet)}
                        className="text-xs flex-1 min-h-[44px]"
                        icon={
                          downloadSuccessId === booklet.id ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {downloadSuccessId === booklet.id ? 'Abrindo...' : 'Baixar PDF'}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BookletPreviewModal
        booklet={selectedBooklet}
        onClose={() => setSelectedBooklet(null)}
        onDownload={handleDownload}
      />
    </>
  );
}
