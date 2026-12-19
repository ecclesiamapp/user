'use client';

import React, { useState, useMemo } from 'react';
import { CalendarClock, BookOpenCheck, ChevronDown } from 'lucide-react';
import {
  NoticeDurationPreset,
  computeExpirationFromPreset,
  formatBrasiliaDateBr,
} from '@/lib/announcements/validity';
import { getBrasiliaDateParts, toSafeDate } from '@/lib/timezone';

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
  { id: 'none', label: 'Contínuo' },
];

function toDateInputValue(iso?: string | null): string {
  if (!iso) return '';
  const date = toSafeDate(iso);
  if (Number.isNaN(date.getTime())) {
    const match = iso.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : '';
  }
  const { year, month, day } = getBrasiliaDateParts(date);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function NoticeValiditySelector({
  startsAt,
  expiresAt,
  readAtPulpit,
  onChange,
  showPulpitToggle = true,
}: NoticeValiditySelectorProps) {
  const [showCustomDates, setShowCustomDates] = useState(false);

  const activePreset = useMemo<NoticeDurationPreset>(() => {
    if (!expiresAt) return 'none';
    const currentVal = toDateInputValue(expiresAt);
    for (const p of PRESETS) {
      if (p.id === 'none') continue;
      if (toDateInputValue(computeExpirationFromPreset(p.id)) === currentVal) {
        return p.id;
      }
    }
    return 'custom';
  }, [expiresAt]);

  const handlePreset = (preset: Exclude<NoticeDurationPreset, 'custom'>) => {
    const nextExpires = computeExpirationFromPreset(preset);
    onChange({
      starts_at: startsAt || new Date().toISOString(),
      expires_at: nextExpires,
      read_at_pulpit: readAtPulpit,
    });
  };

  const startLabel = startsAt ? formatBrasiliaDateBr(startsAt) : 'Hoje';
  const endLabel = expiresAt ? formatBrasiliaDateBr(expiresAt) : null;

  return (
    <div className="p-4 rounded-2xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-primary)] flex items-center gap-1.5">
          <CalendarClock className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Vigência na Secretaria</span>
        </span>
        <button
          type="button"
          onClick={() => setShowCustomDates((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer"
        >
          <span>{showCustomDates ? 'Ocultar datas' : 'Alterar datas'}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              showCustomDates ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Atalhos rápidos com estado ativo destacado */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => {
          const isActive = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePreset(p.id)}
              aria-pressed={isActive}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all min-h-[38px] cursor-pointer ${
                isActive
                  ? 'bg-[#8B1E22] text-[#FAF6F0] border-[#8B1E22] dark:bg-[#FFA82A] dark:text-[#2D1A16] dark:border-[#FFA82A] shadow-xs'
                  : 'border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#8B1E22] hover:text-[#8B1E22] dark:hover:border-[#FFA82A] dark:hover:text-[#FFA82A] text-[var(--dash-text-secondary)]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Resumo legível do período */}
      <p className="text-xs text-[var(--dash-text-secondary)]">
        {endLabel ? (
          <>
            Vigente de <strong className="text-[var(--dash-text-primary)]">{startLabel}</strong> até{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">{endLabel}</strong>
          </>
        ) : (
          <>
            Exibição <strong className="text-[var(--dash-text-primary)]">contínua</strong> a partir de{' '}
            <strong className="text-[var(--dash-text-primary)]">{startLabel}</strong>
          </>
        )}
      </p>

      {/* Datas personalizadas (Progressive Disclosure) */}
      {(showCustomDates || activePreset === 'custom') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--dash-border-subtle)]">
          <div>
            <label className="block text-xs font-bold text-[var(--dash-text-secondary)] mb-1">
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
              className="w-full px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-xs text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 min-h-[42px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--dash-text-secondary)] mb-1">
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
              className="w-full px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-xs text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 min-h-[42px]"
            />
          </div>
        </div>
      )}

      {showPulpitToggle && (
        <label className="flex items-center gap-2.5 pt-2 border-t border-[var(--dash-border-subtle)] cursor-pointer min-h-[36px]">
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
            <BookOpenCheck className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A]" />
            <span>Incluir na Folha de Avisos do Púlpito (A4)</span>
          </span>
        </label>
      )}
    </div>
  );
}
