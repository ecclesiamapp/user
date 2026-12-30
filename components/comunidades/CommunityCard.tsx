'use client';

import React from 'react';
import Link from 'next/link';
import {
  Church,
  MapPin,
  Clock,
  Navigation,
  ArrowRight,
  Map as MapIcon,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { ParishImage } from '@/components/ui/ParishImage';
import { Community, MassSchedule } from '@/types';
import { getCommunitySlug } from '@/lib/communities';

interface CommunityCardProps {
  community: Community;
  schedules?: MassSchedule[];
  onSelectOnMap?: (community: Community) => void;
}

/** Formata horários HH:MM:SS para HH:MM para leitura limpa no card. */
function formatScheduleTime(time: string): string {
  const match = time.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : time;
}

/** Gera iniciais curtas para a capa tipográfica fallback quando não há foto. */
function getCommunityMonogram(name: string): string {
  const cleaned = name
    .replace(/^(comunidade|catedral|grupo de reflexão)\s+/i, '')
    .trim();
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(de|da|do|dos|das|e)$/i.test(w));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'CEB';
}

export function CommunityCard({
  community,
  schedules = [],
  onSelectOnMap,
}: CommunityCardProps) {
  const slug = getCommunitySlug(community);
  const targetHref = community.is_headquarters ? '/' : `/comunidades/${slug}`;
  const isCatedralName = community.name.toLowerCase().includes('catedral');
  const ctaLabel = community.is_headquarters
    ? isCatedralName
      ? 'Acessar Portal da Catedral'
      : 'Acessar Portal da Paróquia'
    : 'Acessar Mini-Site';
  const coverSrc =
    community.banner_url ||
    community.image_url ||
    (community.is_headquarters ? '/images/home/catedral-hero-coro.webp' : undefined);
  const hasPhoto = Boolean(coverSrc);

  // Filtra até 2 horários específicos desta comunidade
  const communitySchedules = schedules
    .filter((s) => {
      if (s.community_id === community.id) return true;
      if (
        community.is_headquarters &&
        (s.id.startsWith('sch-matriz') ||
          s.location_name?.toLowerCase().includes('matriz') ||
          s.location_name?.toLowerCase().includes('catedral'))
      ) {
        return true;
      }
      const nameLower = community.name.toLowerCase();
      if (s.location_name && nameLower.includes(s.location_name.toLowerCase())) {
        return true;
      }
      return false;
    })
    .slice(0, 2);

  const destinationQuery = encodeURIComponent(
    `${community.name}, ${community.address || ''}, ${community.neighborhood || ''}, Colatina - ES`
  );

  const googleMapsUrl =
    community.latitude && community.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${community.latitude},${community.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${destinationQuery}`;

  const isGrupoReflexao =
    community.name.toLowerCase().includes('grupo') ||
    community.name.toLowerCase().includes('reflexão');

  const typeLabel = community.is_headquarters
    ? 'Catedral • Sede'
    : isGrupoReflexao
      ? 'Grupo de Reflexão'
      : 'Comunidade Eclesial';

  const locationLabel = community.neighborhood || community.city;

  return (
    <Card
      className={`rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md bg-[var(--dash-surface)] ${
        community.is_headquarters
          ? 'border-[#FFA82A]/80 ring-2 ring-[#FFA82A]/25'
          : 'border-[var(--dash-border)] hover:border-[#8B1E22]/50'
      }`}
    >
      {/* 1. Miniatura "Mini-Hero Editorial" (16:9) — Espelha o Hero do Mini-Site (ou Portal na Sede) */}
      <Link
        href={targetHref}
        className="relative aspect-video w-full overflow-hidden block group/thumb border-b border-[var(--dash-border)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E22]"
        aria-label={
          community.is_headquarters
            ? `Acessar portal principal de ${community.name}`
            : `Acessar mini-site de ${community.name}`
        }
      >
        {hasPhoto ? (
          <>
            <ParishImage
              src={coverSrc}
              alt={`Fachada de ${community.name}`}
              variant="landscape"
              loading="lazy"
              fallbackClassName="opacity-60"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover/thumb:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1210]/85 via-[#1E1210]/20 to-[#1E1210]/15 pointer-events-none" />
          </>
        ) : (
          /* Fallback Nobre: Capa Tipográfica Litúrgica */
          <div className="relative w-full h-full bg-gradient-to-br from-[#F3ECE0] via-[#EAE0CE] to-[#DFD0B8] dark:from-[#2B1916] dark:via-[#221412] dark:to-[#180E0C] flex flex-col items-center justify-center px-5 text-center transition-transform duration-500 group-hover/thumb:scale-[1.02]">
            <Church className="absolute -right-4 -bottom-4 w-28 h-28 text-[#8B1E22]/10 dark:text-[#FFA82A]/10 pointer-events-none" />
            <div className="w-11 h-11 rounded-2xl bg-[#8B1E22]/10 dark:bg-[#FFA82A]/15 border border-[#8B1E22]/25 dark:border-[#FFA82A]/30 flex items-center justify-center mb-2">
              <span className="font-cinzel text-sm font-bold text-[#8B1E22] dark:text-[#FFA82A]">
                {getCommunityMonogram(community.name)}
              </span>
            </div>
            <p className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#2D1A16] dark:text-[#F6F2EB] line-clamp-1 max-w-[85%]">
              {community.patron_saint || community.name}
            </p>
            {community.foundation_year && (
              <span className="text-xs text-[#6B564B] dark:text-[#D4C7B8] mt-0.5">
                Desde {community.foundation_year}
              </span>
            )}
          </div>
        )}

        {/* Selos Sobrepostos no Topo da Miniatura */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold shadow-xs ${
              community.is_headquarters
                ? 'bg-[#FFA82A] text-[#2D1A16]'
                : hasPhoto
                  ? 'bg-[#2D1A16]/80 text-[#F6F2EB] backdrop-blur-sm'
                  : 'bg-[var(--dash-surface)]/95 text-[#8B1E22] dark:text-[#FFA82A] border border-[var(--dash-border)]'
            }`}
          >
            <Church className="w-3.5 h-3.5 shrink-0" />
            <span>{typeLabel}</span>
          </span>

          {locationLabel && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium truncate max-w-[46%] ${
                hasPhoto
                  ? 'bg-[#2D1A16]/75 text-[#F6F2EB] backdrop-blur-sm'
                  : 'bg-[var(--dash-surface)]/90 text-[var(--dash-text-secondary)] border border-[var(--dash-border)]'
              }`}
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </span>
          )}
        </div>
      </Link>

      {/* 2. Corpo Essencial & Escaneável */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-3">
          {/* Título & Padroeiro */}
          <div>
            <h3 className="font-cinzel text-base sm:text-lg font-bold text-[var(--dash-text-primary)] leading-snug line-clamp-2">
              <Link
                href={targetHref}
                className="hover:text-[#8B1E22] dark:hover:text-[#FFA82A] transition-colors"
              >
                {community.name}
              </Link>
            </h3>

            {community.patron_saint && (
              <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] mt-1 leading-snug">
                Padroeiro(a):{' '}
                <span className="font-semibold text-[#8B1E22] dark:text-[#FFA82A]">
                  {community.patron_saint}
                </span>
              </p>
            )}
          </div>

          {/* Horários Resumidos (sem segundos) */}
          {communitySchedules.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {communitySchedules.map((sch) => (
                <div
                  key={sch.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--dash-bg)] border border-[var(--dash-border)] text-xs font-medium text-[var(--dash-text-primary)]"
                >
                  <Clock className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A] shrink-0" />
                  <span className="font-semibold text-[#8B1E22] dark:text-[#FFA82A]">
                    {sch.day_of_week.split('-')[0]}
                  </span>
                  <span>{formatScheduleTime(sch.time)}</span>
                  <span className="text-[var(--dash-text-muted)]">
                    ({sch.type === 'missa' ? 'Missa' : 'Celebração'})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Localização em 1 linha + Ações Discretas */}
        <div className="pt-2 border-t border-[var(--dash-border)]/70 space-y-1.5">
          {community.address && (
            <p className="text-xs text-[var(--dash-text-muted)] truncate flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A] shrink-0" />
              <span className="truncate">{community.address}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[#8B1E22] dark:hover:text-[#FFA82A] transition-colors min-h-[44px]"
            >
              <Navigation className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
              <span>Como chegar</span>
            </a>

            {onSelectOnMap && (
              <button
                type="button"
                onClick={() => onSelectOnMap(community)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[#8B1E22] dark:hover:text-[#FFA82A] transition-colors min-h-[44px]"
              >
                <MapIcon className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
                <span>Ver no mapa</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Rodapé com Botão Principal Claro (CTA) */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        <Link
          href={targetHref}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B1E22] hover:bg-[#6E171B] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-sm"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      </div>
    </Card>
  );
}
