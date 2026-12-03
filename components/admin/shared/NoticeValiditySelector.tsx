'use client';

import React from 'react';
import { CalendarClock, BookOpenCheck } from 'lucide-react';
import {
  NoticeDurationPreset,
  computeExpirationFromPreset,
  formatBrasiliaDateBr,
} from '@/lib/announcements/validity';

interface NoticeValiditySelectorProps {
  startsAt: string | null | undefined;
  expiresAt: string | null | undefined;
  readAtPulpit: boolean;
  onChange: (next: {
    starts_at: string | null;
    expires_at: string | null;
    read_at_pulpit: boolean;
  }) => void;
  showPulpitToggle?: boolean;
}

const PRESETS: { id: Exclude<NoticeDurationPreset, 'custom'>; label: string }[] = [
  { id: '7d', label: '7 dias' },
  { id: 'end_of_week', label: 'Fim da Semana' },
  { id: '15d', label: '15 dias' },
  { id: '30d', label: '30 dias' },
  { id: 'none', label: 'Sem expiração' },
];

function toDateInputValue(iso?: string | null): string {
  if (!iso) return '';
  const match = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

export function NoticeValiditySelector({
  startsAt,
  expiresAt,
  readAtPulpit,
  onChange,
  showPulpitToggle = true,
}: NoticeValiditySelectorProps) {
  const handlePreset = (preset: Exclude<NoticeDurationPreset, 'custom'>) => {
    const nextExpires = computeExpirationFromPreset(preset);
    onChange({
      starts_at: startsAt || new Date().toISOString(),
      expires_at: nextExpires,
      read_at_pulpit: readAtPulpit,
    });
  };

  return (
    <div className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-primary)] flex items-center gap-1.5">
          <CalendarClock className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Prazo de Validade (Secretaria)</span>
        </span>
        {expiresAt ? (
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            Expira em {formatBrasiliaDateBr(expiresAt)}
          </span>
        ) : (
          <span className="text-[11px] text-[var(--dash-text-secondary)]">Exibição contínua</span>
        )}
      </div>

      {/* Atalhos rápidos de 1 clique */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePreset(p.id)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#8B1E22] hover:text-[#8B1E22] dark:hover:border-[#FFA82A] dark:hover:text-[#FFA82A] text-[var(--dash-text-secondary)] transition-colors min-h-[36px] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Datas personalizadas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--dash-text-secondary)] mb-1">
            Início da Exibição
          </label>
          <input
            type="date"
            value={toDateInputValue(startsAt)}
            onChange={(e) =>
              onChange({
                starts_at: e.target.value ? `${e.target.value}T00:00:00-03:00` : null,
                expires_at: expiresAt || null,
                read_at_pulpit: readAtPulpit,
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-xs text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--dash-text-secondary)] mb-1">
            Data de Expiração
          </label>
          <input
            type="date"
            value={toDateInputValue(expiresAt)}
            onChange={(e) =>
              onChange({
                starts_at: startsAt || null,
                expires_at: e.target.value ? `${e.target.value}T23:59:59-03:00` : null,
                read_at_pulpit: readAtPulpit,
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-xs text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40"
          />
        </div>
      </div>

      {showPulpitToggle && (
        <label className="flex items-center gap-2 pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={readAtPulpit}
            onChange={(e) =>
              onChange({
                starts_at: startsAt || null,
                expires_at: expiresAt || null,
                read_at_pulpit: e.target.checked,
              })
            }
            className="w-4 h-4 rounded text-[#8B1E22] focus:ring-[#8B1E22]"
          />
          <span className="text-xs font-semibold text-[var(--dash-text-primary)] flex items-center gap-1.5">
            <BookOpenCheck className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
            <span>Incluir na Folha de Avisos do Púlpito (A4)</span>
          </span>
        </label>
      )}
    </div>
  );
}
