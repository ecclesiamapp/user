'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Filter,
  ArrowRight,
  Landmark,
} from 'lucide-react';
import type { ParishSpecialEvent } from '@/types';
import {
  formatJubileeDateLabel,
  formatJubileeMonthGroup,
  getJubileeScopeBadgeLabel,
  getJubileeScopeCategory,
  getNextUpcomingJubileeEvent,
  type JubileeScopeFilter,
} from '@/lib/jubilee';
import { JubileeCornerOrnament } from './JubileeBrandElements';

interface JubileeTimelineClientProps {
  events: ParishSpecialEvent[];
}

const SCOPE_OPTIONS: Array<{ value: JubileeScopeFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'paroquial', label: 'Nível Paroquial' },
  { value: 'cebs', label: 'Comunidades (CEBs)' },
  { value: 'cidade', label: 'Nível da Cidade' },
];

export function JubileeTimelineClient({ events }: JubileeTimelineClientProps) {
  const [scopeFilter, setScopeFilter] = useState<JubileeScopeFilter>('todos');
  const [monthFilter, setMonthFilter] = useState<string>('todos');

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [events]
  );

  const nextEvent = useMemo(
    () => getNextUpcomingJubileeEvent(sortedEvents),
    [sortedEvents]
  );

  const monthOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ value: string; label: string }> = [];
    for (const ev of sortedEvents) {
      const key = ev.start_date.slice(0, 7);
      if (!seen.has(key)) {
        seen.add(key);
        list.push({ value: key, label: formatJubileeMonthGroup(ev.start_date) });
      }
    }
    return list;
  }, [sortedEvents]);

  const filteredEvents = useMemo(() => {
    return sortedEvents.filter((ev) => {
      if (monthFilter !== 'todos' && ev.start_date.slice(0, 7) !== monthFilter) {
        return false;
      }
      if (scopeFilter !== 'todos') {
        const scope = getJubileeScopeCategory(ev.location_label || ev.community_name);
        if (scope !== scopeFilter) return false;
      }
      return true;
    });
  }, [sortedEvents, monthFilter, scopeFilter]);

  const groupedByMonth = useMemo(() => {
    const groups: Array<{ monthKey: string; monthLabel: string; items: ParishSpecialEvent[] }> = [];
    for (const ev of filteredEvents) {
      const monthKey = ev.start_date.slice(0, 7);
      let group = groups.find((g) => g.monthKey === monthKey);
      if (!group) {
        group = {
          monthKey,
          monthLabel: formatJubileeMonthGroup(ev.start_date),
          items: [],
        };
        groups.push(group);
      }
      group.items.push(ev);
    }
    return groups;
  }, [filteredEvents]);

  return (
    <div className="space-y-8">
      {/* Destaque do Próximo Evento Jubilar */}
      {nextEvent && (
        <div className="relative rounded-3xl border-2 border-[#B47F18]/55 bg-[#FBF7EE] dark:bg-[var(--dash-surface)] p-5 sm:p-7 shadow-lg overflow-hidden">
          <JubileeCornerOrnament position="top-left" />
          <JubileeCornerOrnament position="top-right" />
          <JubileeCornerOrnament position="bottom-left" />
          <JubileeCornerOrnament position="bottom-right" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#681317]/10 dark:bg-[#B47F18]/15 border border-[#681317]/25 dark:border-[#B47F18]/35 text-[#681317] dark:text-[#FBBF24] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Próximo Marco Jubilar</span>
              </div>

              <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[var(--dash-text-primary)] leading-snug">
                {nextEvent.title}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[var(--dash-text-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Calendar className="w-4 h-4 text-[#B47F18]" />
                  {formatJubileeDateLabel(nextEvent.start_date, nextEvent.end_date)}
                </span>
                {nextEvent.event_time_label && (
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Clock className="w-4 h-4 text-[#B47F18]" />
                    {nextEvent.event_time_label}
                  </span>
                )}
                {(nextEvent.location_label || nextEvent.community_name) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#681317] dark:text-[#FBBF24]" />
                    {nextEvent.location_label || nextEvent.community_name}
                  </span>
                )}
              </div>

              {nextEvent.theme && (
                <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
                  {nextEvent.theme}
                </p>
              )}
            </div>

            <Link
              href={`/programacao/${nextEvent.slug}`}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#681317] hover:bg-[#8B1E22] text-[#FAF6F0] text-xs sm:text-sm font-bold shadow-md transition-all min-h-[44px] shrink-0"
            >
              <span>Detalhes da Celebração</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Barra de Filtros Mobile-First */}
      <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--dash-text-muted)] mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Abrangência:</span>
            </span>
            {SCOPE_OPTIONS.map((opt) => {
              const active = scopeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setScopeFilter(opt.value)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] cursor-pointer border ${
                    active
                      ? 'bg-[#681317] text-[#FAF6F0] border-[#681317] shadow-sm'
                      : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] border-[var(--dash-border)] hover:border-[#B47F18]/50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-64 shrink-0">
            <label htmlFor="jubilee-month-filter" className="sr-only">
              Filtrar por mês
            </label>
            <select
              id="jubilee-month-filter"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="dash-select w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] pl-3.5 pr-10 py-2.5 text-sm font-semibold text-[var(--dash-text-primary)] min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#B47F18]/50"
            >
              <option value="todos">Todos os meses ({sortedEvents.length})</option>
              {monthOptions.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Linha do Tempo Mensal */}
      {groupedByMonth.length === 0 ? (
        <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-8 text-center space-y-2">
          <Landmark className="w-8 h-8 mx-auto text-[#B47F18]" />
          <p className="text-sm font-semibold text-[var(--dash-text-primary)]">
            Nenhum evento encontrado para este filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setScopeFilter('todos');
              setMonthFilter('todos');
            }}
            className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#681317] text-[#FAF6F0] text-xs font-bold min-h-[44px] cursor-pointer"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByMonth.map((group) => (
            <section key={group.monthKey} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#681317]/10 dark:bg-[#B47F18]/15 border border-[#681317]/20 dark:border-[#B47F18]/30 text-[#681317] dark:text-[#FBBF24] text-xs sm:text-sm font-bold uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{group.monthLabel}</span>
                </span>
                <div className="h-px flex-1 bg-[var(--dash-border)]" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.items.map((ev) => {
                  const scope = getJubileeScopeCategory(ev.location_label || ev.community_name);
                  const scopeLabel = getJubileeScopeBadgeLabel(scope);
                  return (
                    <article
                      key={ev.id}
                      className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#B47F18]/50 transition-all p-5 flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#681317] dark:text-[#FBBF24]">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{formatJubileeDateLabel(ev.start_date, ev.end_date)}</span>
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] border border-[var(--dash-border)]">
                            {scopeLabel}
                          </span>
                        </div>

                        <h3 className="font-bold text-base sm:text-lg text-[var(--dash-text-primary)] leading-snug">
                          {ev.title}
                        </h3>

                        {ev.theme && (
                          <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
                            {ev.theme}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--dash-text-muted)]">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {ev.event_time_label && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[var(--dash-text-primary)]">
                              <Clock className="w-3.5 h-3.5 text-[#B47F18]" />
                              {ev.event_time_label}
                            </span>
                          )}
                          {(ev.location_label || ev.community_name) && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#681317] dark:text-[#FBBF24] shrink-0" />
                              <span>{ev.location_label || ev.community_name}</span>
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/programacao/${ev.slug}`}
                          className="inline-flex items-center gap-1 font-bold text-[#681317] dark:text-[#FBBF24] hover:underline min-h-[44px]"
                        >
                          <span>Ver mais</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
