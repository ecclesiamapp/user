'use client';

import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  X,
} from 'lucide-react';
import type { ParishSpecialEvent } from '@/types';
import {
  formatJubileeDateLabel,
  getJubileeScopeBadgeLabel,
  getJubileeScopeCategory,
} from '@/lib/jubilee';

interface JubileeEventCardProps {
  event: ParishSpecialEvent;
}

export function buildJubileeWhatsAppShareUrl(event: ParishSpecialEvent): string {
  const dateLabel = formatJubileeDateLabel(event.start_date, event.end_date);
  const location = event.location_label || event.community_name || 'Catedral de Colatina';
  const lines = [
    `*Ano Jubilar — Catedral de Colatina*`,
    `*${event.title}*`,
    `📅 ${dateLabel}${event.event_time_label ? ` • ${event.event_time_label}` : ''}`,
    `📍 ${location}`,
  ];
  if (event.theme) {
    lines.push(`✨ ${event.theme}`);
  }
  lines.push(`Confira a programação completa: https://catedraldecolatina.org.br/ano-jubilar#${event.slug}`);
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildJubileeMapsSearchUrl(locationText: string): string {
  const query = `${locationText}, Colatina - ES`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildJubileeMapsEmbedUrl(locationText: string): string {
  const query = `${locationText}, Colatina - ES`;
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function JubileeEventCard({ event }: JubileeEventCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const scope = getJubileeScopeCategory(event.location_label || event.community_name);
  const scopeLabel = getJubileeScopeBadgeLabel(scope);
  const locationText =
    event.location_label || event.community_name || 'Catedral do Sagrado Coração de Jesus';

  const hasExtraDescription = Boolean(
    event.description && event.description.trim() !== (event.theme || '').trim()
  );
  const hasMotto = Boolean(event.motto && event.motto.trim().length > 0);
  const hasExpandableDetails = hasExtraDescription || hasMotto;

  const whatsappUrl = buildJubileeWhatsAppShareUrl(event);
  const mapsSearchUrl = buildJubileeMapsSearchUrl(locationText);
  const mapsEmbedUrl = buildJubileeMapsEmbedUrl(locationText);

  return (
    <>
      <article
        id={event.slug}
        className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#B47F18]/50 transition-all p-5 flex flex-col justify-between gap-4 shadow-sm scroll-mt-24"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#681317] dark:text-[#FBBF24]">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatJubileeDateLabel(event.start_date, event.end_date)}</span>
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] border border-[var(--dash-border)]">
              {scopeLabel}
            </span>
          </div>

          <h3 className="font-bold text-base sm:text-lg text-[var(--dash-text-primary)] leading-snug">
            {event.title}
          </h3>

          {event.theme && (
            <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
              {event.theme}
            </p>
          )}

          {/* Metadados diretos no card (Horário e Local) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--dash-text-muted)] pt-1">
            {event.event_time_label && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--dash-text-primary)]">
                <Clock className="w-3.5 h-3.5 text-[#B47F18]" />
                {event.event_time_label}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#681317] dark:text-[#FBBF24] shrink-0" />
              <span>{locationText}</span>
            </span>
          </div>

          {/* Expansão direta no card (sem sair de /ano-jubilar) */}
          {hasExpandableDetails && expanded && (
            <div className="mt-2 pt-3 border-t border-[var(--dash-border)] space-y-2 text-sm text-[var(--dash-text-secondary)] leading-relaxed">
              {hasMotto && (
                <p className="italic text-xs sm:text-sm text-[#681317] dark:text-[#FDE68A] font-medium">
                  &ldquo;{event.motto}&rdquo;
                </p>
              )}
              {hasExtraDescription && (
                <p className="whitespace-pre-line">{event.description}</p>
              )}
            </div>
          )}
        </div>

        {/* Barra de ações diretas no card (Mobile-First, >=44px) */}
        <div className="pt-3 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#B47F18]/50 text-xs font-semibold text-[var(--dash-text-primary)] transition-colors min-h-[44px] cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#681317] dark:text-[#FBBF24]" />
              <span>Mapa</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-emerald-500/50 text-xs font-semibold text-[var(--dash-text-primary)] transition-colors min-h-[44px]"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>WhatsApp</span>
            </a>
          </div>

          {hasExpandableDetails && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-[#681317] dark:text-[#FBBF24] hover:bg-[var(--dash-surface-secondary)] transition-colors min-h-[44px] cursor-pointer"
            >
              <span>{expanded ? 'Recolher' : 'Descrição'}</span>
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </article>

      {/* Modal sob demanda do Mapa (carregamento lazy apenas ao clicar) */}
      {mapOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Mapa de localização: ${event.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140A0B]/75 backdrop-blur-sm"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-[var(--dash-border)]">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B47F18]">
                  Local da Celebração
                </p>
                <h4 className="text-base font-bold text-[var(--dash-text-primary)] leading-snug">
                  {locationText}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                aria-label="Fechar mapa"
                className="p-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full h-72 bg-[var(--dash-surface-secondary)]">
              <iframe
                title={`Mapa — ${locationText}`}
                src={mapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="p-4 flex items-center justify-between gap-3 border-t border-[var(--dash-border)]">
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-xs font-semibold text-[var(--dash-text-secondary)] min-h-[44px] cursor-pointer"
              >
                Fechar
              </button>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#681317] hover:bg-[#8B1E22] text-[#FAF6F0] text-xs font-bold min-h-[44px]"
              >
                <span>Abrir no Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
