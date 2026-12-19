'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, BookOpen, Users, HeartHandshake, ChevronRight } from 'lucide-react';
import { Announcement, CommunityNotice, Community } from '@/types';
import { LiturgicalColorTheme, getLiturgicalColorTheme } from '@/lib/liturgy';
import { mergeCommunityAndParishNotices } from '@/lib/announcements/community-notices';
import { CommunityNoticeModal } from './CommunityNoticeModal';

interface CommunityNoticesCardProps {
  community: Community;
  notices?: CommunityNotice[];
  parishNotices?: Announcement[];
  liturgicalTheme?: LiturgicalColorTheme;
}

export function CommunityNoticesCard({
  community,
  notices = [],
  parishNotices = [],
  liturgicalTheme,
}: CommunityNoticesCardProps) {
  const activeTheme = liturgicalTheme || getLiturgicalColorTheme('verde');
  const [selectedNotice, setSelectedNotice] = useState<CommunityNotice | null>(null);

  // Avisos vigentes da própria CEB + Avisos Paroquiais vigentes (propagados da Catedral)
  const validNotices = mergeCommunityAndParishNotices(notices, parishNotices);
  const displayNotices = validNotices.slice(0, 3);

  const getNoticeIcon = (index: number) => {
    if (index === 0) return <BookOpen className="w-5 h-5 text-[#FFA82A]" />;
    if (index === 1) return <Users className="w-5 h-5 text-[#FFA82A]" />;
    return <HeartHandshake className="w-5 h-5 text-[#FFA82A]" />;
  };

  return (
    <>
      <div className={`surface-ivory-bento relative h-full flex-1 rounded-3xl bg-gradient-to-b from-[#251B18]/95 via-[#1D1614]/95 to-[#161210]/95 border ${activeTheme.cardBorderClass} p-6 sm:p-7 shadow-xl shadow-black/40 overflow-hidden flex flex-col justify-between transition-colors duration-300`}>
        {/* Badge Numérico no Topo Direito (Acento Litúrgico Cirúrgico) */}
        <div className={`absolute top-0 right-0 w-10 h-10 rounded-bl-2xl rounded-tr-3xl ${activeTheme.numberBadgeClass} flex items-center justify-center font-serif font-bold text-sm shadow-sm transition-all duration-300`}>
          2
        </div>

        <div className="space-y-4 flex-1 flex flex-col justify-between">
          <div className="min-h-[64px] flex flex-col justify-start">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF3E3] tracking-tight">
              Mural de Avisos da Comunidade
            </h2>
            <p className="text-xs text-[#EAE3D9]/70 mt-1 line-clamp-1">
              Comunicados e convites da {community.name} • Toque para ler na íntegra
            </p>
          </div>

          {/* Grade de Avisos Vigentes (ou Estado Vazio Limpo) */}
          {displayNotices.length === 0 ? (
            <div className="my-auto rounded-2xl bg-[#2D211D]/60 border border-[#C8A463]/20 p-5 text-center space-y-2">
              <p className="font-serif text-sm font-semibold text-[#FFF3E3]">
                Nenhum aviso vigente para esta comunidade no momento.
              </p>
              <p className="text-xs text-[#EAE3D9]/70">
                Os avisos paroquiais da Catedral também ficam disponíveis no mural geral.
              </p>
              <Link
                href="/avisos"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFA82A] hover:underline pt-1"
              >
                <span>Ver Mural Geral de Avisos</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto py-1">
              {displayNotices.map((notice, idx) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => setSelectedNotice(notice)}
                  className="rounded-2xl bg-[#2D211D]/80 border border-[#C8A463]/30 p-3.5 flex flex-col justify-between min-h-[125px] relative overflow-hidden group hover:border-[#FFA82A] hover:bg-[#382621] hover:scale-[1.02] transition-all text-left cursor-pointer shadow-xs"
                  title={`Clique para ler o aviso: ${notice.title}`}
                >
                  <div className="flex items-center justify-between w-full gap-1.5">
                    <div className="p-1.5 rounded-xl bg-black/40 border border-white/10 group-hover:border-[#FFA82A]/40 transition-colors">
                      {getNoticeIcon(idx)}
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFA82A]/15 border border-[#FFA82A]/30 text-[#FFCC36] text-[10px] font-bold uppercase tracking-wider">
                      {notice.scope === 'paroquial' ? 'Paroquial' : 'Comunidade'}
                    </span>
                  </div>

                  <div className="space-y-0.5 mt-2">
                    <h3 className="font-serif font-bold text-xs text-white leading-tight line-clamp-2 group-hover:text-amber-200 transition-colors">
                      {notice.title}
                    </h3>
                    <span className="block text-[10px] text-[#FFA82A]/80 font-medium">
                      {new Date(notice.date + 'T12:00:00').toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Barra Estilizada Inferior Alinhada com Card 1 */}
        <div className="pt-5 mt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 min-h-[46px]">
          <div className="flex items-center gap-2 text-xs text-[#EAE3D9]/70">
            <BookOpen className="w-3.5 h-3.5 text-[#FFA82A]" />
            <span className="text-xs font-medium font-serif italic">Mural atualizado semanalmente</span>
          </div>

          {validNotices.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedNotice(validNotices[0] || null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2D211D] hover:bg-[#3D2C27] border border-[#C8A463]/30 text-white font-medium text-xs transition-colors min-h-[44px] cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-[#FFA82A]" />
              <span>
                {validNotices.length}{' '}
                {validNotices.length === 1 ? 'Comunicado Disponível' : 'Comunicados Disponíveis'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Modal de Detalhamento do Comunicado */}
      <CommunityNoticeModal
        isOpen={selectedNotice !== null}
        onClose={() => setSelectedNotice(null)}
        notice={selectedNotice}
        allNotices={validNotices}
        communityName={community.name}
        liturgicalTheme={activeTheme}
      />
    </>
  );
}
