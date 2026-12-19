'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Bell, Search, AlertCircle, CalendarClock, Church, ArrowRight } from 'lucide-react';
import { formatBrasiliaDateBr } from '@/lib/announcements/validity';
import { stripBlockMarkers } from '@/lib/announcements/content-blocks';

export interface PublicNoticeItem {
  id: string;
  title: string;
  content: string;
  sourceLabel: string;
  communitySlug?: string | null;
  isUrgent: boolean;
  publishedAt: string;
  expiresAt?: string | null;
}

interface AvisosBoardClientProps {
  items: PublicNoticeItem[];
}

export function AvisosBoardClient({ items }: AvisosBoardClientProps) {
  const [scope, setScope] = useState<'all' | 'cathedral' | 'cebs'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (scope === 'cathedral' && item.communitySlug) return false;
      if (scope === 'cebs' && !item.communitySlug) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.sourceLabel.toLowerCase().includes(q)
      );
    });
  }, [items, scope, query]);

  return (
    <div className="space-y-6">
      {/* Filtros e Busca */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--dash-surface)] border border-[var(--dash-border)] rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Todos os Avisos' },
            { id: 'cathedral', label: 'Catedral (Sede)' },
            { id: 'cebs', label: 'Comunidades (CEBs)' },
          ].map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id as typeof scope)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] cursor-pointer ${
                  active
                    ? 'bg-[#8B1E22] text-white shadow-xs'
                    : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] border border-[var(--dash-border)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-72">
          <Search className="w-4 h-4 text-[var(--dash-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar aviso..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-xs text-[var(--dash-text-primary)] placeholder-[var(--dash-text-muted)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 min-h-[44px]"
          />
        </div>
      </div>

      {/* Lista de Avisos */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-2">
          <Bell className="w-8 h-8 mx-auto text-[var(--dash-text-muted)]" />
          <p className="font-cinzel text-base font-bold text-[var(--dash-text-primary)]">
            Nenhum aviso vigente encontrado
          </p>
          <p className="text-xs text-[var(--dash-text-secondary)] max-w-md mx-auto">
            Todos os comunicados da secretaria exibidos aqui possuem prazo de validade automático e são atualizados semanalmente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`p-5 sm:p-6 rounded-2xl bg-[var(--dash-surface)] border transition-all flex flex-col justify-between space-y-4 ${
                item.isUrgent
                  ? 'border-rose-500/40 ring-1 ring-rose-500/15'
                  : 'border-[var(--dash-border)] hover:border-[#FFA82A]/50'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFA82A]/15 text-[#B75319] dark:text-[#FFCC36] text-[11px] font-bold">
                    <Church className="w-3.5 h-3.5" />
                    <span>{item.sourceLabel}</span>
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    {item.isUrgent && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-[10px] font-bold uppercase">
                        <AlertCircle className="w-3 h-3" />
                        Urgente
                      </span>
                    )}
                    {item.expiresAt && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--dash-text-secondary)]">
                        <CalendarClock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Válido até {formatBrasiliaDateBr(item.expiresAt)}</span>
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="font-cinzel text-base sm:text-lg font-bold text-[var(--dash-text-primary)] leading-snug">
                  {item.title}
                </h2>

                <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] leading-relaxed whitespace-pre-line font-sans">
                  {stripBlockMarkers(item.content)}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--dash-border-subtle)] flex items-center justify-between text-xs text-[var(--dash-text-muted)]">
                <span>Publicado em {formatBrasiliaDateBr(item.publishedAt) || item.publishedAt}</span>
                {item.communitySlug && (
                  <Link
                    href={`/comunidades/${item.communitySlug}`}
                    className="inline-flex items-center gap-1 font-bold text-[#8B1E22] dark:text-[#FCA5A5] hover:underline min-h-[36px]"
                  >
                    <span>Ver comunidade</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
